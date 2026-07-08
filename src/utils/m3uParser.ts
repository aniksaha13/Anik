import { Channel } from "../types";

export function parseM3U(m3uText: string): Channel[] {
  const lines = m3uText.split(/\r?\n/);
  const channels: Channel[] = [];
  
  let currentInfo: {
    name: string;
    logo: string;
    category: string;
  } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.startsWith("#EXTINF:")) {
      // Parse info line
      // Format: #EXTINF:duration tvg-id="..." tvg-logo="..." group-title="...",Channel Name
      
      // Extract tvg-logo
      const logoMatch = line.match(/tvg-logo="([^"]+)"/i) || line.match(/logo="([^"]+)"/i);
      const logo = logoMatch ? logoMatch[1] : "";

      // Extract group-title (category)
      const groupMatch = line.match(/group-title="([^"]+)"/i) || line.match(/category="([^"]+)"/i);
      const category = groupMatch ? groupMatch[1] : "General";

      // Extract channel name
      // Channel name is usually after the last comma
      const commaIndex = line.lastIndexOf(",");
      let name = "Unknown Channel";
      if (commaIndex !== -1) {
        name = line.substring(commaIndex + 1).trim();
      } else {
        // Fallback: search tvg-name
        const tvgNameMatch = line.match(/tvg-name="([^"]+)"/i);
        if (tvgNameMatch) name = tvgNameMatch[1];
      }

      // Clean name of weird characters or spaces
      name = name.replace(/[\r\n]/g, "").trim();

      currentInfo = {
        name: name || "Unnamed Stream",
        logo,
        category: category || "General"
      };
    } else if (line && !line.startsWith("#") && currentInfo) {
      // This line is the stream URL
      channels.push({
        id: `ch-${Math.random().toString(36).substr(2, 9)}-${i}`,
        name: currentInfo.name,
        url: line,
        logo: currentInfo.logo,
        category: currentInfo.category
      });
      currentInfo = null; // Reset for next channel
    }
  }

  return channels;
}
