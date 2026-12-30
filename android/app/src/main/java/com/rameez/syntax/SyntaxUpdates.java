package com.rameez.syntax;

import android.content.Intent;
import android.net.Uri;
import android.os.SystemClock;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicBoolean;

import javax.net.ssl.HttpsURLConnection;

/**
 * Public update check. Fetches the release list from GitHub and hands the raw
 * JSON to the web layer, which decides whether a newer installer exists. Nothing
 * about the learner is sent: the request carries no identifier, no history and no
 * study data, and the app only calls this when the learner taps Check for updates.
 */
@CapacitorPlugin(name = "SyntaxUpdates")
public final class SyntaxUpdates extends Plugin {
    private static final String API = "https://api.github.com/repos/MrWalbeck/Syntax/releases?per_page=10";
    private static final String RELEASES = "https://github.com/MrWalbeck/Syntax/releases";
    private static final int TIMEOUT_MS = 8000;
    private static final int MAX_BYTES = 524288;
    private final AtomicBoolean busy = new AtomicBoolean(false);

    @PluginMethod
    public void readReleases(PluginCall call) {
        // Only the public class build talks to the update channel; a QA package
        // with a different id must never offer the public installer.
        if (!"com.rameez.syntax".equals(getContext().getPackageName()) || !busy.compareAndSet(false, true)) {
            call.reject("Public update check unavailable");
            return;
        }
        new Thread(() -> fetch(call), "syntax-update-check").start();
    }

    private void fetch(PluginCall call) {
        HttpsURLConnection connection = null;
        InputStream stream = null;
        long deadline = SystemClock.elapsedRealtime() + TIMEOUT_MS;
        try {
            connection = (HttpsURLConnection) new URL(API).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setRequestMethod("GET");
            connection.setUseCaches(false);
            connection.setConnectTimeout(TIMEOUT_MS);
            connection.setReadTimeout(TIMEOUT_MS);
            connection.setRequestProperty("Accept", "application/vnd.github+json");
            connection.setRequestProperty("X-GitHub-Api-Version", "2022-11-28");
            connection.setRequestProperty("User-Agent", "Syntax-Update-Check");
            String contentType = connection.getContentType();
            if (connection.getResponseCode() != 200 || contentType == null || !contentType.startsWith("application/json")
                    || connection.getContentLength() > MAX_BYTES) {
                throw new IOException("Release check unavailable");
            }
            stream = connection.getInputStream();
            ByteArrayOutputStream body = new ByteArrayOutputStream();
            byte[] chunk = new byte[8192];
            int read;
            while ((read = stream.read(chunk)) != -1) {
                if (body.size() + read > MAX_BYTES || SystemClock.elapsedRealtime() > deadline) {
                    throw new IOException("Release check timed out");
                }
                body.write(chunk, 0, read);
            }
            if (SystemClock.elapsedRealtime() > deadline) throw new IOException("Release check timed out");
            JSObject result = new JSObject();
            result.put("json", new String(body.toByteArray(), StandardCharsets.UTF_8));
            call.resolve(result);
        } catch (IOException | RuntimeException error) {
            call.reject("Release check unavailable");
        } finally {
            try {
                if (stream != null) stream.close();
            } catch (IOException ignored) {
                // The body is already read; a failed close changes nothing.
            }
            if (connection != null) connection.disconnect();
            busy.set(false);
        }
    }

    /** Opens the verified download page in the browser; the learner installs it. */
    @PluginMethod
    public void openRelease(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith(RELEASES + "/download/v") || !url.endsWith(".apk") || url.contains(" ")) {
            call.reject("Browser unavailable");
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("Browser unavailable");
        }
    }
}
