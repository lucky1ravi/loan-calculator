/** Saves a file that the page made. Nothing is sent anywhere. */
export function saveFile(file: Blob, name: string) {
  const address = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
  // Safari on iPhones can lose the file if its address is cleared at once.
  setTimeout(() => URL.revokeObjectURL(address), 60_000);
}
