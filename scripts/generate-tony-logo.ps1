Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\tanmay Wagh\.gemini\antigravity\brain\5dba7af0-6407-4679-93d8-8bec48a190ec\.user_uploaded\media_1795090173364_95020630.jpg"
$destPng = "E:\saas\ide\resources\icon.png"
$destExtPng = "E:\saas\ide\extensions\mycode-ai-assistant\resources\logo.png"
$destExt24 = "E:\saas\ide\extensions\mycode-ai-assistant\resources\logo24.png"
$destIco = "E:\saas\ide\resources\win32\code.ico"

# Load source image
$srcImage = [System.Drawing.Image]::FromFile($srcPath)

function Create-Circular-Bitmap($src, $targetSize) {
    $bmp = New-Object System.Drawing.Bitmap($targetSize, $targetSize)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    # Clip to circle
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddEllipse(2, 2, $targetSize - 4, $targetSize - 4)
    $g.SetClip($path)

    # Calculate proportional crop (center)
    $minDim = [Math]::Min($src.Width, $src.Height)
    $srcX = ($src.Width - $minDim) / 2
    $srcY = ($src.Height - $minDim) / 2
    $srcRect = New-Object System.Drawing.Rectangle($srcX, $srcY, $minDim, $minDim)
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $targetSize, $targetSize)

    $g.DrawImage($src, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.ResetClip()

    # Draw stylish border
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 59, 130, 246), 3)
    $g.DrawEllipse($pen, 2, 2, $targetSize - 4, $targetSize - 4)

    $g.Dispose()
    return $bmp
}

# 1. 512x512 Main Icon
$bmp512 = Create-Circular-Bitmap $srcImage 512
$bmp512.Save($destPng, [System.Drawing.Imaging.ImageFormat]::Png)

# 2. Extension Logo
$bmp128 = Create-Circular-Bitmap $srcImage 128
$bmp128.Save($destExtPng, [System.Drawing.Imaging.ImageFormat]::Png)

# 3. 24x24 Activity Bar Icon
$bmp24 = Create-Circular-Bitmap $srcImage 24
$bmp24.Save($destExt24, [System.Drawing.Imaging.ImageFormat]::Png)

# 4. Save ICO
$hIcon = $bmp128.GetHicon()
$icon = [System.Drawing.Icon]::FromHandle($hIcon)
$fileStream = New-Object System.IO.FileStream($destIco, [System.IO.FileMode]::Create)
$icon.Save($fileStream)
$fileStream.Close()

$srcImage.Dispose()
Write-Host "Images and ICO generated successfully!"
