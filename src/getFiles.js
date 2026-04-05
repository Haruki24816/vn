export async function getFiles(event) {
  const items = event.dataTransfer.items
  const files = {}
  async function loop(entry) {
    if (entry.isFile) {
      files[entry.fullPath] = await new Promise((resolve) => {
        entry.file((file) => {
          resolve(file)
        })
      })
    } else {
      const directoryReader = entry.createReader()
      const children = await new Promise((resolve) => {
        directoryReader.readEntries((children) => {
          resolve(children)
        })
      })
      for (const child of children) {
        await loop(child)
      }
    }
  }
  for (const item of items) {
    const entry = item.webkitGetAsEntry()
    await loop(entry)
  }
  return files
}
