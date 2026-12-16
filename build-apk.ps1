param([string]$ToolsRoot=(Join-Path (Split-Path -Parent $PSScriptRoot) 'android-tools'),[string]$Output=(Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) 'outputs/UniCep-v3.1.apk'))
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Invoke-Checked([string]$Exe,[string[]]$Arguments){& $Exe @Arguments;if($LASTEXITCODE -ne 0){throw "Command failed: $Exe ($LASTEXITCODE)"}}
$taskAapt=(Get-ChildItem -LiteralPath $ToolsRoot -Filter aapt2.exe -Recurse | Select-Object -First 1).FullName
$taskPlatform=(Get-ChildItem -LiteralPath $ToolsRoot -Filter android.jar -Recurse | Select-Object -First 1).FullName
if(-not $taskAapt -or -not $taskPlatform){throw 'Android build tools and platform are missing.'}
$taskBin=Split-Path -Parent $taskAapt
$taskLambda=Join-Path $taskBin 'core-lambda-stubs.jar'
if(-not (Test-Path -LiteralPath $taskLambda)){throw 'Android core-lambda-stubs.jar is missing.'}
$taskCompilePath="$taskPlatform;$taskLambda"
$taskJava=(Get-Command java.exe).Source
$taskModernJava=(Get-ChildItem -LiteralPath $ToolsRoot -Filter java.exe -Recurse | Select-Object -First 1).FullName
if($taskModernJava){$taskJava=$taskModernJava}
$taskCompiler=(Get-ChildItem -LiteralPath $ToolsRoot -Filter javac.exe -Recurse | Select-Object -First 1).FullName
if($taskCompiler){$taskJava=Join-Path (Split-Path -Parent $taskCompiler) 'java.exe'}
$taskBuild=Join-Path $PSScriptRoot 'build'
foreach($taskDir in @('res','gen','classes','dex','assets/web','source/web','source/android','source/tests')){New-Item -ItemType Directory -Force -Path (Join-Path $taskBuild $taskDir) | Out-Null}
# Source archive excludes generated APKs, state, downloaded tools, and signing keys.
Copy-Item -Path (Join-Path $PSScriptRoot 'web/*') -Destination (Join-Path $taskBuild 'source/web') -Force -Exclude source.zip
Copy-Item -Path (Join-Path $PSScriptRoot 'android/*') -Destination (Join-Path $taskBuild 'source/android') -Recurse -Force
Copy-Item -Path (Join-Path $PSScriptRoot 'tests/*') -Destination (Join-Path $taskBuild 'source/tests') -Force
Copy-Item -Path (Join-Path $PSScriptRoot 'README.md'),(Join-Path $PSScriptRoot 'preview.mjs'),(Join-Path $PSScriptRoot 'build-apk.ps1'),(Join-Path $PSScriptRoot 'transpile.cjs'),(Join-Path $PSScriptRoot 'package.json') -Destination (Join-Path $taskBuild 'source') -Force
$taskSourceZip=Join-Path $PSScriptRoot 'web/source.zip'
Compress-Archive -Path (Join-Path $taskBuild 'source/*') -DestinationPath $taskSourceZip -Force
Copy-Item -Path (Join-Path $PSScriptRoot 'web/*') -Destination (Join-Path $taskBuild 'assets/web') -Force
& node (Join-Path $PSScriptRoot 'transpile.cjs') (Join-Path $taskBuild 'assets/web')
if($LASTEXITCODE -ne 0){throw 'JavaScript compatibility build failed.'}
$taskResZip=Join-Path $taskBuild 'resources.zip'
Invoke-Checked $taskAapt @('compile','--dir',(Join-Path $PSScriptRoot 'android/res'),'-o',$taskResZip)
$taskUnsigned=Join-Path $taskBuild 'unsigned.apk'
Invoke-Checked $taskAapt @('link','-o',$taskUnsigned,'-I',$taskPlatform,'--manifest',(Join-Path $PSScriptRoot 'android/AndroidManifest.xml'),'--java',(Join-Path $taskBuild 'gen'),'--min-sdk-version','26','--target-sdk-version','35','--version-code','4','--version-name','3.1.0','-A',(Join-Path $taskBuild 'assets'),$taskResZip)
$taskJavaSources=@(Get-ChildItem -Path (Join-Path $PSScriptRoot 'android/src'),(Join-Path $taskBuild 'gen') -Filter '*.java' -Recurse | ForEach-Object FullName)
if($taskCompiler){Invoke-Checked $taskCompiler (@('-encoding','UTF-8','-source','8','-target','8','-classpath',$taskCompilePath,'-d',(Join-Path $taskBuild 'classes'))+$taskJavaSources)}
else {Invoke-Checked $taskJava (@('-jar',(Join-Path $ToolsRoot 'ecj.jar'),'-encoding','UTF-8','-1.8','-bootclasspath',$taskCompilePath,'-d',(Join-Path $taskBuild 'classes'))+$taskJavaSources)}
$taskClasses=@(Get-ChildItem -LiteralPath (Join-Path $taskBuild 'classes') -Filter '*.class' -Recurse | ForEach-Object FullName)
Invoke-Checked $taskJava (@('-cp',(Join-Path $taskBin 'lib/d8.jar'),'com.android.tools.r8.D8','--release','--lib',$taskPlatform,'--min-api','26','--output',(Join-Path $taskBuild 'dex'))+$taskClasses)
$taskArchive=[IO.Compression.ZipFile]::Open($taskUnsigned,[IO.Compression.ZipArchiveMode]::Update)
try{
    # Windows aapt2 may emit backslashes in nested asset paths; Android assets need '/'.
    $taskBackslashEntries=@($taskArchive.Entries | Where-Object {$_.FullName.Contains('\')})
    foreach($taskEntry in $taskBackslashEntries){
        $taskName=$taskEntry.FullName.Replace('\','/')
        $taskMemory=[IO.MemoryStream]::new();$taskInput=$taskEntry.Open()
        try{$taskInput.CopyTo($taskMemory)}finally{$taskInput.Dispose()}
        $taskEntry.Delete()
        $taskNew=$taskArchive.CreateEntry($taskName,[IO.Compression.CompressionLevel]::Optimal)
        $taskOut=$taskNew.Open()
        try{$taskMemory.Position=0;$taskMemory.CopyTo($taskOut)}finally{$taskOut.Dispose();$taskMemory.Dispose()}
    }
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($taskArchive,(Join-Path $taskBuild 'dex/classes.dex'),'classes.dex',[IO.Compression.CompressionLevel]::Optimal) | Out-Null
    foreach($taskName in @('assets/web/index.html','assets/web/app.js','assets/web/model.js','assets/web/campus.js','assets/web/campus.css','assets/web/academics.js','assets/web/student.js','assets/web/student.css','assets/web/ui.js','assets/web/readability.css','assets/web/source.zip')){if(-not $taskArchive.GetEntry($taskName)){throw "Missing asset: $taskName"}}
}finally{$taskArchive.Dispose()}
$taskAligned=Join-Path $taskBuild 'aligned.apk'
Invoke-Checked (Join-Path $taskBin 'zipalign.exe') @('-f','4',$taskUnsigned,$taskAligned)
$taskPrivate=Join-Path $PSScriptRoot '.private';New-Item -ItemType Directory -Force -Path $taskPrivate | Out-Null
$taskKey=Join-Path $taskPrivate 'unicep-demo.jks'
if(-not (Test-Path $taskKey)){$taskKeytool=Join-Path (Split-Path -Parent $taskJava) 'keytool.exe';if(-not(Test-Path $taskKeytool)){$taskKeytool='C:/Program Files/Java/jre1.8.0_51/bin/keytool.exe'};Invoke-Checked $taskKeytool @('-genkeypair','-keystore',$taskKey,'-alias','unicep-demo','-storepass','android','-keypass','android','-dname','CN=UniCep Demo, O=UniCep, C=TR','-keyalg','RSA','-keysize','2048','-validity','10000')}
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Output) | Out-Null
Invoke-Checked $taskJava @('-jar',(Join-Path $taskBin 'lib/apksigner.jar'),'sign','--v4-signing-enabled','false','--ks',$taskKey,'--ks-key-alias','unicep-demo','--ks-pass','pass:android','--key-pass','pass:android','--out',$Output,$taskAligned)
Invoke-Checked $taskJava @('-jar',(Join-Path $taskBin 'lib/apksigner.jar'),'verify','--verbose',$Output)
Invoke-Checked $taskAapt @('dump','badging',$Output)
Get-Item -LiteralPath $Output | Select-Object FullName,Length
Get-FileHash -LiteralPath $Output -Algorithm SHA256
