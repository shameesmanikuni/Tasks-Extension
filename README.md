
# Task Organizer – Browser Extension

A lightweight browser extension for organizing tasks and keeping related links and notes together. Create a task for a project, assignment, research topic, or anything else, then add the URLs and text notes you need inside it.

## Features

- **Create multiple task lists** – Make a separate task for each project, assignment, topic, or activity.
- **Keep related items together** – Add multiple items to each task. An item can contain a URL, a text note, or both.
- **Open saved links quickly** – Open a saved URL in a new browser tab directly from the task.
- **Edit saved items** – Update the URL or note whenever the information changes.
- **Rename tasks** – Change a task's title without recreating the task or its items.
- **Delete tasks and items** – Remove an entire task or an individual item when it is no longer needed.
- **Reorder with drag and drop** – Rearrange tasks on the home screen and rearrange items within a task.
- **Keep data between browser sessions** – Task data is saved using the browser's `chrome.storage.local` extension storage.

## How to Use

### 1. Create a task

1. Open the extension from the browser toolbar.
2. Select the **+** button on the home screen.
3. Enter a task name.
4. Select **Add** or press **Enter**.

The new task will appear in your task list.

### 2. Add links or notes to a task

1. Open the task you want to work on.
2. Select the **+** button.
3. Enter a URL, a note, or both.
4. Select **Save**.

You can use an item for a website link, a reminder, a short piece of reference text, or a combination of a link and its description.

### 3. Open a saved link

- **Left-click** a URL to open it in a new active tab. The extension popup closes after the tab is opened.
- **Middle-click** a URL to open it in a background tab while keeping the extension popup open.

If a URL is entered without an `http`-style prefix, the extension adds `https://` when opening it.

### 4. Edit an item

1. Open the task containing the item.
2. Select the item you want to change.
3. Update its URL or note.
4. Select **Save**.

### 5. Rename or delete a task

- **Rename:** Open the task, select the edit icon, change the title, and save it using the check icon.
- **Delete:** Open the task and select the delete icon. The task and the items stored inside it are removed.

### 6. Delete an item

1. Open the task containing the item.
2. Select the item.
3. Select **Delete** in the item editor.

### 7. Change the order

Drag a task to a different position on the home screen. Inside a task, drag an item to change its position in that task's list.

## Data Storage

The extension stores its task data in the browser's local extension storage under the `tasks` key using `chrome.storage.local`.

The data is organized as tasks. Each task has an ID, a title, and a list of items. Each item stores a URL and a note as text fields.

Example of the data structure:

```json
{
  "tasks": [
    {
      "id": 1730000000000,
      "title": "Project Research",
      "links": [
        {
          "url": "https://example.com",
          "note": "Main reference website"
        },
        {
          "url": "",
          "note": "Review the second chapter"
        }
      ]
    }
  ]
}
```

## Installation for Local Development

1. Keep the extension files together in one project folder.
2. Open `chrome://extensions` in Google Chrome or the equivalent extensions page in a compatible Chromium-based browser.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the project folder.
6. Pin the extension to the browser toolbar for convenient access.

## Technology

- HTML
- JavaScript
- Chrome Extension APIs:
  - `chrome.storage.local` for saving task data
  - `chrome.tabs.create` for opening saved URLs in browser tabs

## Current Scope

The current implementation manages **URLs and text notes** inside tasks. It does not upload or attach files. It also does not currently include task completion checkboxes, due dates, reminders, cloud synchronization, or account-based storage.

---

Made to keep tasks, reference links, and notes organized in one convenient place.
