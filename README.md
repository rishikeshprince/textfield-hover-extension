# Textfield Hover Viewer

A modern, lightweight browser extension designed to make reading and editing textfields easier. It automatically projects small, crowded text boxes into a beautiful, pill-shaped expanded view. 

## Features
- **Auto-expansion**: Displays a dynamic, pill-shaped overlay that expands smoothly to fit text.
- **Inner Scroll**: Seamlessly handles text overflow with a custom-styled scrollbar.
- **Real-Time Sync**: Any changes made in the overlay instantly sync back to the original form.
- **Host Site Support**: Forwards keyboard events seamlessly to trigger website autocomplete recommendations (like Google Search).
- **Auto-show Configuration**: Includes a customizable Options page to whitelist domains where the expanded view opens instantly upon clicking.
- **Sleek Aesthetics**: Native light-blue focus borders, exact corner rounding, and elegant padding to improve reading focus.

## Installation Instructions

Since this extension isn't published on the Chrome Web Store, you can easily install it locally using your browser's built-in Developer Mode:

1. **Download the project**: Clone this repository or download the ZIP code and extract it to a folder on your computer.
2. **Open your Browser's Extensions Page**:
   - In Google Chrome: Navigate to \`chrome://extensions/\`
   - In Microsoft Edge: Navigate to \`edge://extensions/\`
   - In Brave: Navigate to \`brave://extensions/\`
3. **Enable Developer Mode**: Find the **Developer mode** toggle in the top-right corner of the extensions page and turn it ON.
4. **Load the Extension**: 
   - Click the **Load unpacked** button that appears in the top-left corner.
   - Select the folder containing these extension files (the folder with the \`manifest.json\` file).
5. **Pin and Setup**: Pin the extension to your toolbar for easy access. Click the extension icon and select **Options** to add domains to your auto-show whitelist!

## Usage

1. **Click Activation**: For standard websites, clicking any input field or textarea will display a small \`📝\` button next to it. Click the button to launch the expanded viewer.
2. **Whitelist Activation**: On domains added to your Options page, clicking any field will instantly bring up the expanded view, bypassing the button.
3. You can seamlessly close the overlay by clicking anywhere outside of it, pressing \`Esc\`, or hitting the circular close \`X\` button.
