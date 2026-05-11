--[[
    Vitrum RP - Simple Queue System (Server Side)
    Place this file in: garrysmod/lua/autorun/server/sv_queue.lua
--]]

local MAX_SLOTS = game.MaxPlayers()
local Queue = {}

-- Function to get player position in queue
local function GetQueuePos(steamid64)
    for i, id in ipairs(Queue) do
        if id == steamid64 then return i end
    end
    return nil
end

-- Hook when a player tries to connect
hook.Add("CheckPassword", "VitrumQueueSystem", function(steamid64, ip, sv_password, cl_password, name)
    local playerCount = player.GetCount()
    
    -- If server is not full, let them in
    if playerCount < MAX_SLOTS then
        return true
    end

    -- If server is full, add to queue if not already there
    if not GetQueuePos(steamid64) then
        table.insert(Queue, steamid64)
    end

    local pos = GetQueuePos(steamid64)
    
    -- We can't easily change sv_loadingurl per player, 
    -- but we can show them a message or wait.
    -- Real queue systems usually "Reject" the player with a message 
    -- that includes their position, but that's not ideal for a loading screen.
    
    -- BETTER APPROACH: 
    -- Most servers use a global sv_loadingurl and the loading screen 
    -- fetches the position from a web API.
    
    return false, "Le serveur est plein. Position en file d'attente : #" .. pos
end)

-- Remove player from queue when they disconnect or successfully connect
hook.Add("PlayerInitialSpawn", "RemoveFromQueue", function(ply)
    local id = ply:SteamID64()
    for i, qId in ipairs(Queue) do
        if qId == id then
            table.remove(Queue, i)
            break
        end
    end
end)

print("[Vitrum RP] Queue System Loaded.")
