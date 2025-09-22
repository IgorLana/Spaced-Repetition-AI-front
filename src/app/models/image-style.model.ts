export enum ImageStyle {
  CARTOON_STYLE = 'CARTOON_STYLE',
  PHOTOREALISM_STYLE = 'PHOTOREALISM_STYLE',
  ANIME_STYLE = 'ANIME_STYLE',
  FILME_STYLE = 'FILME_STYLE',
  GENERAL_PHOTOREALISM_STYLE = 'GENERAL_PHOTOREALISM_STYLE'
}

export const ImageStyleLabel: Record<ImageStyle, string> = {
  [ImageStyle.CARTOON_STYLE]: 'Cartoon',
  [ImageStyle.PHOTOREALISM_STYLE]: 'Fotorrealista',
  [ImageStyle.ANIME_STYLE]: 'Anime',
  [ImageStyle.FILME_STYLE]: 'Cinematográfico',
  [ImageStyle.GENERAL_PHOTOREALISM_STYLE]: 'Fotorrealista (Geral)'
};