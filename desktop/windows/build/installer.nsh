!macro customWelcomePage
  !insertmacro skipPageIfUpdated
  !define MUI_WELCOMEPAGE_TITLE 'Welcome to Syntax Setup'
  !define MUI_WELCOMEPAGE_TEXT 'Install Syntax, the offline app for learning English sentence structure.$\r$\n$\r$\nClick Next to continue.'
  !insertmacro MUI_PAGE_WELCOME
!macroend
