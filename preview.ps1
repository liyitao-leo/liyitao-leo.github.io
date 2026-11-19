param(
    [ValidateRange(1024, 65535)]
    [int]$Port = 4000,
    [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'

# Use the project setup's portable Ruby first, then a regular Ruby installation.
$portableRuby = Join-Path $env:LOCALAPPDATA 'PersonalSiteDev\ruby-3.3.11\bin'
if (Test-Path (Join-Path $portableRuby 'ruby.exe')) {
    $env:Path = "$portableRuby;$env:Path"
}

if (-not (Get-Command bundle -ErrorAction SilentlyContinue)) {
    throw 'Bundler was not found. Follow the Windows setup section in README.md.'
}

Push-Location -LiteralPath $PSScriptRoot
try {
    if ($OpenBrowser) {
        $previewUrl = "http://127.0.0.1:$Port/"
        try {
            $page = Invoke-WebRequest -UseBasicParsing -Uri $previewUrl -TimeoutSec 2
            if ($page.Content -match 'name="personal-site-preview"') {
                Start-Process $previewUrl
                return
            }
        } catch { } # The preview server is not running yet.
    }
    bundle check
    if ($LASTEXITCODE -ne 0) {
        bundle install
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }

    # Load Bundler directly so Ruby paths containing spaces work on Windows.
    $browserArgs = @()
    if ($OpenBrowser) { $browserArgs += '--open-url' }
    ruby -rbundler/setup -S jekyll serve --host 127.0.0.1 --port $Port --livereload @browserArgs
    exit $LASTEXITCODE
}
finally {
    Pop-Location
}
