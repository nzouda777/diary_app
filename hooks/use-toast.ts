// Fichier minimal pour simuler les toasts
export function toast({ title, description, variant = "default" }) {
  console.log(`Toast: ${variant} - ${title} - ${description}`)
}
