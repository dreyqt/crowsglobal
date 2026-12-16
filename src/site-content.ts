import { createContext, useContext } from 'react'
import type { Story } from './data'
import { families, type ClassFamily, type Weapon } from './data'

export type ManagedStory = Story & { image?: string }
export type ShopProduct = { id: string; name: string; description: string; price: string; image?: string }
export const siteArtwork = [
  { id: 'logo', label: 'CROWS GLOBAL logo' },
  { id: 'hero', label: 'Landing page and hero artwork' },
  { id: 'community', label: 'Community section' },
  { id: 'battle', label: 'Battle, events, and rankings artwork' },
  { id: 'citadel', label: 'Citadel, guides, and webshop artwork' },
  { id: 'dragon', label: 'Dragon and game-feature artwork' },
  ...families.map(family => ({ id: family.art, label: `${family.name} class artwork` })),
]
export type SiteContent = {
  news: ManagedStory[]
  events: ManagedStory[]
  downloadLinks: { pc: string; mobile: string }
  products: ShopProduct[]
  rates: { experience: string; drop: string; gold: string; weaponMastery: string }
  discordUrl: string
  discordEnabled: boolean
  classes: ClassFamily[]
  siteImages: Record<string, string>
}

const storageKey = 'crows.site-content.v1'
export const defaultDiscordUrl = 'https://discord.gg/BYnUGdy9GD'
export const emptySiteContent: SiteContent = {
  news: [],
  events: [],
  downloadLinks: { pc: '', mobile: '' },
  products: [],
  rates: { experience: 'TBA', drop: 'TBA', gold: 'TBA', weaponMastery: 'TBA' },
  discordUrl: defaultDiscordUrl,
  discordEnabled: false,
  classes: families,
  siteImages: {},
}
export const SiteContentContext = createContext<SiteContent>(emptySiteContent)
export const useSiteContent = () => useContext(SiteContentContext)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isManagedStory(value: unknown): value is ManagedStory {
  if (!isRecord(value)) return false
  return ['slug', 'category', 'title', 'summary', 'art'].every(key => typeof value[key] === 'string') &&
    ['image', 'date', 'startsAt', 'endsAt', 'requirements', 'rewards'].every(key => value[key] === undefined || typeof value[key] === 'string')
}

function isProduct(value: unknown): value is ShopProduct {
  if (!isRecord(value)) return false
  return ['id', 'name', 'description', 'price'].every(key => typeof value[key] === 'string') &&
    (value.image === undefined || typeof value.image === 'string')
}

function isRates(value: unknown): value is SiteContent['rates'] {
  return isRecord(value) && ['experience', 'drop', 'gold', 'weaponMastery'].every(key => typeof value[key] === 'string')
}

function isWeapon(value: unknown): value is Weapon {
  if (!isRecord(value)) return false
  return typeof value.name === 'string' && typeof value.icon === 'string' &&
    Array.isArray(value.stages) && value.stages.every(stage => typeof stage === 'string') &&
    (value.image === undefined || typeof value.image === 'string') &&
    (value.stageImages === undefined || Array.isArray(value.stageImages) && value.stageImages.every(image => image === undefined || typeof image === 'string')) &&
    (value.stageCharacterImages === undefined || Array.isArray(value.stageCharacterImages) && value.stageCharacterImages.every(image => image === undefined || typeof image === 'string')) &&
    (value.stageCharacterVideos === undefined || Array.isArray(value.stageCharacterVideos) && value.stageCharacterVideos.every(video => video === undefined || typeof video === 'string')) &&
    (value.skillPreviews === undefined || Array.isArray(value.skillPreviews) && value.skillPreviews.every(video => typeof video === 'string')) &&
    (value.skills === undefined || Array.isArray(value.skills) && value.skills.every(skill => isRecord(skill) && typeof skill.name === 'string' && (skill.image === undefined || typeof skill.image === 'string')))
}

function isClassFamily(value: unknown): value is ClassFamily {
  if (!isRecord(value)) return false
  return ['name', 'art', 'icon', 'role', 'description'].every(key => typeof value[key] === 'string') &&
    ['image', 'iconImage'].every(key => value[key] === undefined || typeof value[key] === 'string') &&
    Array.isArray(value.weapons) && value.weapons.every(isWeapon)
}

function isSiteImages(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every(image => typeof image === 'string')
}

function mergeCurrentClassAssets(saved: ClassFamily[]): ClassFamily[] {
  return saved.map((family, index) => {
    const defaults = families.find(current => current.art === family.art) ?? families[index]
    if (!defaults) return family
    return {
      ...family,
      image: defaults.image,
      weapons: family.weapons.map((weapon, weaponIndex) => {
        const defaultWeapon = defaults.weapons.find(current => current.name === weapon.name) ?? defaults.weapons[weaponIndex]
        return defaultWeapon ? { ...weapon, image: defaultWeapon.image, stageImages: defaultWeapon.stageImages, stageCharacterImages: defaultWeapon.stageCharacterImages, stageCharacterVideos: defaultWeapon.stageCharacterVideos, skillPreviews: defaultWeapon.skillPreviews } : weapon
      }),
    }
  })
}

export function readSiteContent(): { content: SiteContent; warning: string } {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { content: emptySiteContent, warning: '' }
    const value: unknown = JSON.parse(raw)
    if (
      !isRecord(value) ||
      !Array.isArray(value.news) || !value.news.every(isManagedStory) ||
      !Array.isArray(value.events) || !value.events.every(isManagedStory) ||
      !isRecord(value.downloadLinks) || typeof value.downloadLinks.pc !== 'string' || typeof value.downloadLinks.mobile !== 'string' ||
      !Array.isArray(value.products) || !value.products.every(isProduct) ||
      !isRates(value.rates) ||
      typeof value.discordUrl !== 'string' ||
      value.discordEnabled !== undefined && typeof value.discordEnabled !== 'boolean' ||
      value.classes !== undefined && (!Array.isArray(value.classes) || !value.classes.every(isClassFamily)) ||
      value.siteImages !== undefined && !isSiteImages(value.siteImages)
    ) return { content: emptySiteContent, warning: 'Saved content could not be read. It may have been created by an incompatible version.' }
    return {
      content: {
        ...emptySiteContent,
        ...value,
        discordUrl: isPublicUrl(value.discordUrl) ? value.discordUrl : defaultDiscordUrl,
        discordEnabled: typeof value.discordEnabled === 'boolean' ? value.discordEnabled : false,
        classes: Array.isArray(value.classes) ? mergeCurrentClassAssets(value.classes) : families,
        siteImages: isSiteImages(value.siteImages) ? value.siteImages : {},
      } as SiteContent,
      warning: '',
    }
  } catch {
    return { content: emptySiteContent, warning: 'Browser storage is unavailable. Content cannot be loaded.' }
  }
}

export function isPublicUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}
