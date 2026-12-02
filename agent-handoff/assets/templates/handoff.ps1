param(
    [ValidateSet("plan", "result")]
    [string]$Stage = "result",
    [switch]$Print,
    [string]$PromptFile
)

$ErrorActionPreference = "Stop"
try {
    $handoffDir = $PSScriptRoot
    $project = Split-Path -Path $handoffDir -Parent

    if (-not $PromptFile) {
        if ($Stage -eq "plan") {
            $PromptFile = Join-Path $handoffDir "plan_review_prompt.txt"
            if (-not (Test-Path -LiteralPath (Join-Path $handoffDir "plan.md"))) {
                [Console]::Error.WriteLine("handoff: warning: plan.md not found; the reviewer will report it missing.")
            }
        } else {
            $PromptFile = Join-Path $handoffDir "review_prompt.txt"
        }
    }

    $round = "1"
    $statePath = Join-Path $handoffDir "state.md"
    if (Test-Path -LiteralPath $statePath) {
        $state = [System.IO.File]::ReadAllText($statePath, [System.Text.Encoding]::UTF8)
        $key = if ($Stage -eq "plan") { "plan_round" } else { "round" }
        $match = [regex]::Match($state, "${key}\s*:\s*(\d+)")
        if ($match.Success) { $round = $match.Groups[1].Value }
    }

    $template = [System.IO.File]::ReadAllText($PromptFile, [System.Text.Encoding]::UTF8)
    $text = $template.Replace("{ROOT}", $project).Replace("{ROUND}", $round)

    if ($Print) {
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        [Console]::Out.Write($text)
        exit 0
    }

    Set-Clipboard -Value $text
    $label = if ($Stage -eq "plan") { "Plan review" } else { "Review" }
    Write-Host "$label prompt copied (round $round). Paste into the reviewing AI."
}
catch {
    [Console]::Error.WriteLine("handoff: " + $_.Exception.Message)
    exit 1
}
