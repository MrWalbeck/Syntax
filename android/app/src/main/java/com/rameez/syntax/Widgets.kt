package com.rameez.syntax

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.net.Uri
import android.os.Build
import android.widget.RemoteViews
import androidx.core.view.WindowCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.time.LocalDate
import java.util.Calendar

private const val STORE = "syntax_widget_snapshot"
private fun day(): String {
    val now = Calendar.getInstance()
    return "%04d-%02d-%02d".format(java.util.Locale.US,now.get(Calendar.YEAR),now.get(Calendar.MONTH)+1,now.get(Calendar.DAY_OF_MONTH))
}
private fun tipIndex(size: Int): Int {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) return ((LocalDate.now().toEpochDay() % size + size) % size).toInt()
    val local = Calendar.getInstance(); val utc = Calendar.getInstance(java.util.TimeZone.getTimeZone("UTC"))
    utc.clear();utc.set(local.get(Calendar.YEAR),local.get(Calendar.MONTH),local.get(Calendar.DAY_OF_MONTH))
    return (((utc.timeInMillis / 86400000) % size + size) % size).toInt()
}
private fun route(context: Context, practice: Boolean): PendingIntent {
    val intent = Intent(context, MainActivity::class.java).apply {
        action = if(practice) Intent.ACTION_VIEW else Intent.ACTION_MAIN
        if(practice) {
            val scheme = if (context.packageName == "com.rameez.syntax.qa") "syntax-qa" else "syntax"
            data = Uri.parse("$scheme://practice")
        }
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
    }
    return PendingIntent.getActivity(context, if(practice) 31 else 30, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
}
private fun label(value: Int) = "${value.coerceIn(0,100)}%"
private fun circle(pct: Int, dark: Boolean): Bitmap {
    val bitmap = Bitmap.createBitmap(128,128,Bitmap.Config.ARGB_8888)
    val canvas=Canvas(bitmap); val paint=Paint(Paint.ANTI_ALIAS_FLAG)
    val bounds=RectF(17f,17f,111f,111f); paint.style=Paint.Style.STROKE; paint.strokeWidth=12f; paint.strokeCap=Paint.Cap.ROUND
    paint.color=Color.parseColor(if(dark) "#3A3631" else "#E8E1D6");canvas.drawOval(bounds,paint)
    paint.color=Color.parseColor(if(dark) "#DB6A33" else "#B9501D");canvas.drawArc(bounds,-90f,360f*pct.coerceIn(0,100)/100,false,paint)
    paint.style=Paint.Style.FILL;paint.color=Color.parseColor(if(dark) "#FAF7F2" else "#1F1D1A");paint.textAlign=Paint.Align.CENTER;paint.textSize=30f
    canvas.drawText(label(pct),64f,74f,paint)
    return bitmap
}
abstract class SyntaxWidget(private val variant: Int): AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        for (id in ids) manager.updateAppWidget(id, render(context, variant))
    }
    companion object {
        internal fun refresh(context: Context) {
            val manager=AppWidgetManager.getInstance(context)
            listOf(StreakWidget::class.java,TipWidget::class.java,ProgressWidget::class.java).forEachIndexed { i, type ->
                for(id in manager.getAppWidgetIds(ComponentName(context,type))) manager.updateAppWidget(id,render(context,i))
            }
        }
        private fun render(context: Context, variant: Int): RemoteViews {
            val preferences=context.getSharedPreferences(STORE,Context.MODE_PRIVATE)
            val dark=context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
            val snap=preferences.getString("day","") ?: ""
            val previous=Calendar.getInstance().apply{add(Calendar.DATE,-1)}
            val yesterday="%04d-%02d-%02d".format(java.util.Locale.US,previous.get(Calendar.YEAR),previous.get(Calendar.MONTH)+1,previous.get(Calendar.DAY_OF_MONTH))
            val ui=RemoteViews(context.packageName, listOf(R.layout.syntax_widget_streak,R.layout.syntax_widget_tip,R.layout.syntax_widget_progress)[variant])
            ui.setOnClickPendingIntent(R.id.widget_root,route(context,false))
            when(variant) {
                0 -> {
                    val streak=if(snap==day()||snap==yesterday) preferences.getInt("streak",0) else 0
                    val goal=if(snap==day())preferences.getInt("goal",0) else 0
                    ui.setTextViewText(R.id.widget_title,"$streak day streak")
                    ui.setImageViewBitmap(R.id.widget_ring,circle(goal,dark))
                    ui.setContentDescription(R.id.widget_ring,"Daily goal: ${label(goal)}")
                }
                1 -> {
                    val tips=try{context.assets.open("public/daily-tips.json").bufferedReader().use { org.json.JSONArray(it.readText()) }}catch(_:Exception){null}
                    val tip=if(tips!=null&&tips.length()>0) tips.optString(tipIndex(tips.length())) else "Try replacing a noun phrase with a pronoun."
                    ui.setTextViewText(R.id.widget_body,tip)
                    ui.setOnClickPendingIntent(R.id.widget_action,route(context,true))
                }
                else -> {
                    val percent=preferences.getInt("progress",0)
                    ui.setTextViewText(R.id.widget_title,"Level ${preferences.getInt("level",1)}")
                    ui.setTextViewText(R.id.widget_body,"${preferences.getInt("xp",0)} XP · ${preferences.getInt("questions",0)} questions")
                    ui.setImageViewBitmap(R.id.widget_ring,circle(percent,dark))
                    ui.setContentDescription(R.id.widget_ring,"Course progress: ${label(percent)}")
                }
            }
            return ui
        }
    }
}
class StreakWidget: SyntaxWidget(0)
class TipWidget: SyntaxWidget(1)
class ProgressWidget: SyntaxWidget(2)

@CapacitorPlugin(name="WidgetBridge")
class WidgetBridge: Plugin() {
    @PluginMethod fun updateWidgets(call: PluginCall) {
        try {
            val data=call.getObject("data") ?: JSObject()
            context.getSharedPreferences(STORE,Context.MODE_PRIVATE).edit()
                .putString("day",data.optString("day",day())).putInt("streak",data.optInt("streak").coerceAtLeast(0))
                .putInt("goal",data.optInt("goal").coerceIn(0,100)).putInt("progress",data.optInt("progress").coerceIn(0,100))
                .putInt("xp",data.optInt("xp").coerceAtLeast(0)).putInt("questions",data.optInt("questions").coerceAtLeast(0))
                .putInt("level",data.optInt("level",1).coerceAtLeast(1)).apply()
            SyntaxWidget.refresh(context)
            call.resolve()
        } catch(e:Exception) { call.reject("Widget update failed",e) }
    }
    @PluginMethod fun appearance(call:PluginCall) {
        val dark=call.getBoolean("dark",true)==true
        context.getSharedPreferences(STORE,Context.MODE_PRIVATE).edit().putBoolean("appDark",dark).apply()
        activity.runOnUiThread {
            val window=activity.window
            val bars=Color.parseColor(if(dark) "#1F1D1A" else "#FAF7F2")
            val controller=WindowCompat.getInsetsController(window,window.decorView)
            controller.isAppearanceLightStatusBars=!dark
            controller.isAppearanceLightNavigationBars=!dark
            window.statusBarColor=bars
            window.navigationBarColor=bars
            getBridge().webView.setBackgroundColor(bars)
            activity.findViewById<android.view.View>(android.R.id.content).setBackgroundColor(bars)
            call.resolve()
        }
    }
}
