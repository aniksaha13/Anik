export interface Channel {
  id: string;
  name: string;
  url: string;
  logo: string;
  category: string;
  isFavorite?: boolean;
}

export interface Playlist {
  name: string;
  url: string;
  channels: Channel[];
  categories: string[];
}
