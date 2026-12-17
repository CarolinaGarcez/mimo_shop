param(
  [Parameter(Mandatory = $true)][string]$FramesDirectory,
  [Parameter(Mandatory = $true)][string]$OutputPath
)

Add-Type -AssemblyName PresentationCore
$files = Get-ChildItem -LiteralPath $FramesDirectory -Filter '*.jpg' | Sort-Object Name
if ($files.Count -lt 8) { throw "A gravação precisa de pelo menos 8 quadros; encontrados: $($files.Count)." }
$encoder = [System.Windows.Media.Imaging.GifBitmapEncoder]::new()
foreach ($file in $files) {
  $stream = [System.IO.File]::OpenRead($file.FullName)
  try {
    $decoder = [System.Windows.Media.Imaging.BitmapDecoder]::Create($stream, [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
    $source = $decoder.Frames[0]
    $transform = [System.Windows.Media.ScaleTransform]::new(0.75, 0.75)
    $scaled = [System.Windows.Media.Imaging.TransformedBitmap]::new($source, $transform)
    $metadata = [System.Windows.Media.Imaging.BitmapMetadata]::new('gif')
    $metadata.SetQuery('/grctlext/Delay', [uint16]7)
    $metadata.SetQuery('/grctlext/Disposal', [byte]2)
    $encoder.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($scaled, $null, $metadata, $null))
  } finally {
    $stream.Dispose()
  }
}
$destination = [System.IO.File]::Create($OutputPath)
try { $encoder.Save($destination) } finally { $destination.Dispose() }
Write-Output "Encoded $($files.Count) browser frames to $OutputPath"
