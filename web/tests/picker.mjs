// Exercise the same popover and listbox that mouse and keyboard users see.
export async function openPicker(page, selector) {
  await page.locator(selector).click();
  const input = page.locator(selector + '-panel input');
  await page.waitForSelector(selector + '-panel input:focus');
  return input;
}

export async function pick(page, selector, value) {
  await openPicker(page, selector);
  await page.locator(selector + '-list [role=option][data-value="' + value + '"]').click();
}
