[Setup]
AppName=OneBuy EPOS Helper
AppVersion=1.0.3
PrivilegesRequired=admin
DisableProgramGroupPage=yes
OutputBaseFilename=OneBuy-EPOS-Helper-Setup

; ✅ deprecated x64 emas, x64compatible ishlatamiz
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

; ✅ 64-bit Program Files (x86) ga tushmasin
DefaultDirName={commonpf64}\OneBuy\EposHelper

[Dirs]
Name: "{app}\logs"

[Files]
Source: "epos-helper.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "nssm.exe"; DestDir: "{app}"; Flags: ignoreversion

; ✅ runtime certlar (bridge ishlashi uchun)
Source: "certs\*"; DestDir: "{app}\certs"; Flags: ignoreversion recursesubdirs createallsubdirs

; ✅ root cert (trust qilish uchun)
Source: "certs\onebuy-root.crt"; DestDir: "{tmp}"; Flags: ignoreversion

[Run]
; 0) Agar old service qolgan bo‘lsa, jim tozalab yuboramiz (xato bo‘lsa ham davom etadi)
Filename: "cmd.exe"; \
Parameters: "/C """"{app}\nssm.exe"" stop OneBuyEposHelper >nul 2>&1"""; \
Flags: runhidden waituntilterminated

Filename: "cmd.exe"; \
Parameters: "/C """"{app}\nssm.exe"" remove OneBuyEposHelper confirm >nul 2>&1"""; \
Flags: runhidden waituntilterminated

; 1) Root cert’ni trust qilish
Filename: "certutil.exe"; \
Parameters: "-addstore Root ""{tmp}\onebuy-root.crt"""; \
Flags: runhidden waituntilterminated

; 2) Service o‘rnatish
Filename: "{app}\nssm.exe"; \
Parameters: "install OneBuyEposHelper ""{app}\epos-helper.exe"""; \
Flags: runhidden waituntilterminated

; 3) Working directory (certs shu yerda)
Filename: "{app}\nssm.exe"; \
Parameters: "set OneBuyEposHelper AppDirectory ""{app}"""; \
Flags: runhidden waituntilterminated

; 4) Loglar (MUHIM: agar start bo‘lmasa, sababini shu yerdan ko‘ramiz)
Filename: "{app}\nssm.exe"; \
Parameters: "set OneBuyEposHelper AppStdout ""{app}\logs\stdout.log"""; \
Flags: runhidden waituntilterminated

Filename: "{app}\nssm.exe"; \
Parameters: "set OneBuyEposHelper AppStderr ""{app}\logs\stderr.log"""; \
Flags: runhidden waituntilterminated

; 5) Auto-start (Windows boot bilan)
Filename: "{app}\nssm.exe"; \
Parameters: "set OneBuyEposHelper Start SERVICE_AUTO_START"; \
Flags: runhidden waituntilterminated

; 6) HOZIROQ start
Filename: "{app}\nssm.exe"; \
Parameters: "start OneBuyEposHelper"; \
Flags: runhidden waituntilterminated

[UninstallRun]
Filename: "{app}\nssm.exe"; Parameters: "stop OneBuyEposHelper"; Flags: runhidden waituntilterminated; RunOnceId: "StopSvc"
Filename: "{app}\nssm.exe"; Parameters: "remove OneBuyEposHelper confirm"; Flags: runhidden waituntilterminated; RunOnceId: "RemoveSvc"