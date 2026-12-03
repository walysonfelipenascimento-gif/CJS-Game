-- EXÉRCITO BRASILEIRO | Cinematic Opening v1
-- LocalScript -> StarterPlayer > StarterPlayerScripts
-- Configure os IDs dos seus próprios assets antes de publicar.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local Lighting = game:GetService("Lighting")
local SoundService = game:GetService("SoundService")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

-- TROQUE PELOS ASSETS QUE VOCÊ TEM AUTORIZAÇÃO PARA USAR.
local CREST_IMAGE_ID = "rbxassetid://0"       -- Brasão oficial / imagem autorizada
local FOREST_IMAGE_ID = "rbxassetid://0"      -- Imagem panorâmica da floresta do jogo
local ANTHEM_SOUND_ID = ""                    -- Gravação autorizada do Hino do Exército Brasileiro
local AMBIENCE_SOUND_ID = ""                  -- Som ambiente de floresta autorizado

local COLORS = {
    gold = Color3.fromRGB(222, 190, 112),
    dark = Color3.fromRGB(5, 9, 12),
    ivory = Color3.fromRGB(239, 235, 220),
}

local function make(className, properties, parent)
    local object = Instance.new(className)
    for key, value in pairs(properties) do
        object[key] = value
    end
    object.Parent = parent
    return object
end

local gui = make("ScreenGui", {
    Name = "EB_CinematicOpening",
    IgnoreGuiInset = true,
    ResetOnSpawn = false,
    DisplayOrder = 10000,
    ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
}, playerGui)

local root = make("Frame", {
    Name = "Root",
    Size = UDim2.fromScale(1, 1),
    BackgroundColor3 = COLORS.dark,
    BorderSizePixel = 0,
}, gui)

local forest = make("ImageLabel", {
    Name = "ForestReveal",
    Size = UDim2.fromScale(1, 1),
    BackgroundColor3 = Color3.fromRGB(12, 25, 20),
    Image = FOREST_IMAGE_ID,
    ImageTransparency = 1,
    ScaleType = Enum.ScaleType.Crop,
    BorderSizePixel = 0,
    ZIndex = 1,
}, root)

local forestTint = make("Frame", {
    Name = "ForestTint",
    Size = UDim2.fromScale(1, 1),
    BackgroundColor3 = Color3.fromRGB(2, 8, 7),
    BackgroundTransparency = 0.35,
    BorderSizePixel = 0,
    ZIndex = 2,
}, forest)

local shade = make("Frame", {
    Name = "OpeningShade",
    Size = UDim2.fromScale(1, 1),
    BackgroundColor3 = Color3.new(0, 0, 0),
    BackgroundTransparency = 0,
    BorderSizePixel = 0,
    ZIndex = 10,
}, root)

local crest = make("ImageLabel", {
    Name = "Crest",
    AnchorPoint = Vector2.new(0.5, 0.5),
    Position = UDim2.fromScale(0.5, 0.46),
    Size = UDim2.fromScale(0.23, 0.34),
    BackgroundTransparency = 1,
    Image = CREST_IMAGE_ID,
    ImageTransparency = 1,
    ScaleType = Enum.ScaleType.Fit,
    ZIndex = 20,
}, root)
make("UIAspectRatioConstraint", { AspectRatio = 0.78, DominantAxis = Enum.DominantAxis.Height }, crest)

local crestGlow = make("Frame", {
    Name = "CrestGlow",
    AnchorPoint = Vector2.new(0.5, 0.5),
    Position = UDim2.fromScale(0.5, 0.46),
    Size = UDim2.fromScale(0.34, 0.42),
    BackgroundColor3 = COLORS.gold,
    BackgroundTransparency = 0.94,
    BorderSizePixel = 0,
    ZIndex = 19,
}, root)
make("UICorner", { CornerRadius = UDim.new(1, 0) }, crestGlow)

local leftDoor = make("Frame", {
    Name = "LeftOpeningPanel",
    Size = UDim2.fromScale(0.5, 1),
    Position = UDim2.fromScale(0, 0),
    BackgroundColor3 = Color3.fromRGB(4, 8, 9),
    BorderSizePixel = 0,
    ZIndex = 30,
}, root)
local rightDoor = make("Frame", {
    Name = "RightOpeningPanel",
    Size = UDim2.fromScale(0.5, 1),
    Position = UDim2.fromScale(0.5, 0),
    BackgroundColor3 = Color3.fromRGB(4, 8, 9),
    BorderSizePixel = 0,
    ZIndex = 30,
}, root)

local goldLine = make("Frame", {
    Name = "CenterLine",
    AnchorPoint = Vector2.new(0.5, 0.5),
    Position = UDim2.fromScale(0.5, 0.5),
    Size = UDim2.new(0, 2, 0.34, 0),
    BackgroundColor3 = COLORS.gold,
    BackgroundTransparency = 0.15,
    BorderSizePixel = 0,
    ZIndex = 31,
}, root)

local title = make("TextLabel", {
    Name = "GameTitle",
    AnchorPoint = Vector2.new(0.5, 0.5),
    Position = UDim2.fromScale(0.5, 0.72),
    Size = UDim2.fromScale(0.9, 0.12),
    BackgroundTransparency = 1,
    Text = "EXÉRCITO BRASILEIRO",
    TextColor3 = COLORS.ivory,
    TextTransparency = 1,
    TextScaled = true,
    Font = Enum.Font.GothamBlack,
    ZIndex = 40,
}, root)
make("UITextSizeConstraint", { MinTextSize = 18, MaxTextSize = 46 }, title)
make("UIStroke", { Color = Color3.fromRGB(0, 0, 0), Transparency = 0.35, Thickness = 1.5 }, title)

local subtitle = make("TextLabel", {
    Name = "Subtitle",
    AnchorPoint = Vector2.new(0.5, 0.5),
    Position = UDim2.fromScale(0.5, 0.80),
    Size = UDim2.fromScale(0.8, 0.045),
    BackgroundTransparency = 1,
    Text = "HONRA • CORAGEM • MISSÃO",
    TextColor3 = COLORS.gold,
    TextTransparency = 1,
    TextScaled = true,
    Font = Enum.Font.GothamMedium,
    ZIndex = 40,
}, root)
make("UITextSizeConstraint", { MinTextSize = 10, MaxTextSize = 18 }, subtitle)

local startButton = make("TextButton", {
    Name = "StartButton",
    AnchorPoint = Vector2.new(0.5, 0.5),
    Position = UDim2.fromScale(0.5, 0.9),
    Size = UDim2.fromScale(0.24, 0.075),
    BackgroundColor3 = Color3.fromRGB(24, 48, 36),
    BackgroundTransparency = 1,
    BorderSizePixel = 0,
    Text = "INICIAR",
    TextColor3 = COLORS.ivory,
    TextTransparency = 1,
    TextScaled = true,
    Font = Enum.Font.GothamBold,
    AutoButtonColor = true,
    Visible = false,
    ZIndex = 50,
}, root)
make("UICorner", { CornerRadius = UDim.new(0, 8) }, startButton)
make("UIStroke", { Color = COLORS.gold, Transparency = 1, Thickness = 1.5 }, startButton)
make("UITextSizeConstraint", { MinTextSize = 14, MaxTextSize = 22 }, startButton)

local ambience
if AMBIENCE_SOUND_ID ~= "" then
    ambience = make("Sound", {
        Name = "ForestAmbience",
        SoundId = AMBIENCE_SOUND_ID,
        Volume = 0,
        Looped = true,
    }, SoundService)
    ambience:Play()
    TweenService:Create(ambience, TweenInfo.new(2), { Volume = 0.28 }):Play()
end

local anthem
if ANTHEM_SOUND_ID ~= "" then
    anthem = make("Sound", {
        Name = "OpeningAnthem",
        SoundId = ANTHEM_SOUND_ID,
        Volume = 0,
        Looped = false,
    }, SoundService)
    anthem:Play()
    TweenService:Create(anthem, TweenInfo.new(1.8), { Volume = 0.65 }):Play()
end

local function tween(object, duration, properties, style, direction)
    local info = TweenInfo.new(duration, style or Enum.EasingStyle.Quad, direction or Enum.EasingDirection.Out)
    local animation = TweenService:Create(object, info, properties)
    animation:Play()
    return animation
end

-- Abertura gradual: ambiente, brasão, abertura das folhas e revelação da mata.
task.wait(0.8)
tween(shade, 2.2, { BackgroundTransparency = 0.12 })
tween(crest, 1.6, { ImageTransparency = 0, Size = UDim2.fromScale(0.25, 0.37) }, Enum.EasingStyle.Back)
tween(crestGlow, 1.8, { BackgroundTransparency = 0.82 })
task.wait(2.5)

tween(crest, 0.8, { ImageTransparency = 1, Size = UDim2.fromScale(0.18, 0.27) })
tween(crestGlow, 0.8, { BackgroundTransparency = 1 })
task.wait(0.35)

tween(forest, 1.8, { ImageTransparency = 0 })
tween(forestTint, 1.8, { BackgroundTransparency = 0.28 })
tween(leftDoor, 2.1, { Position = UDim2.fromScale(-0.51, 0) }, Enum.EasingStyle.Quint)
tween(rightDoor, 2.1, { Position = UDim2.fromScale(1.01, 0) }, Enum.EasingStyle.Quint)
tween(goldLine, 1.0, { BackgroundTransparency = 1, Size = UDim2.new(0, 2, 0.7, 0) })
task.wait(1.25)

tween(title, 1.3, { TextTransparency = 0, Position = UDim2.fromScale(0.5, 0.68) }, Enum.EasingStyle.Quint)
task.wait(0.35)
tween(subtitle, 1.1, { TextTransparency = 0 })
task.wait(0.6)

-- A trilha principal termina junto com a chegada do botão.
if anthem and anthem.IsPlaying then
    tween(anthem, 1.5, { Volume = 0 })
    task.delay(1.55, function()
        if anthem then anthem:Stop() end
    end)
end

startButton.Visible = true
tween(startButton, 0.8, { BackgroundTransparency = 0, TextTransparency = 0 })
local stroke = startButton:FindFirstChildOfClass("UIStroke")
if stroke then tween(stroke, 0.8, { Transparency = 0.12 }) end

local clicked = false
startButton.Activated:Connect(function()
    if clicked then return end
    clicked = true
    startButton.Active = false
    tween(startButton, 0.25, { BackgroundTransparency = 1, TextTransparency = 1 })
    tween(title, 0.35, { TextTransparency = 1 })
    tween(subtitle, 0.25, { TextTransparency = 1 })
    if ambience and ambience.IsPlaying then
        tween(ambience, 1, { Volume = 0 })
    end
    local fade = make("Frame", {
        Name = "ExitFade",
        Size = UDim2.fromScale(1, 1),
        BackgroundColor3 = Color3.new(0, 0, 0),
        BackgroundTransparency = 1,
        BorderSizePixel = 0,
        ZIndex = 100,
    }, root)
    tween(fade, 1.2, { BackgroundTransparency = 0 })
    task.wait(1.25)
    if ambience then ambience:Stop(); ambience:Destroy() end
    if anthem then anthem:Destroy() end
    gui:Destroy()
    -- O personagem e o mapa continuam sob controle normal do jogo.
end)

-- Pequena proteção visual para garantir a interface no primeiro plano.
gui.Enabled = true
