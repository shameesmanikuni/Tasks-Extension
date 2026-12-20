document.addEventListener('DOMContentLoaded', () => {
  // Views
  const homeView = document.getElementById('home-view');
  const detailView = document.getElementById('detail-view');
  const linkEditView = document.getElementById('link-edit-view');
  
  // Home Elements
  const taskList = document.getElementById('task-list');
  const showNewTaskBtn = document.getElementById('show-new-task-btn');
  const newTaskContainer = document.getElementById('new-task-container');
  const newTaskTitle = document.getElementById('new-task-title');
  const addTaskBtn = document.getElementById('add-task-btn');
  
  // Task Detail Elements
  const linkList = document.getElementById('link-list');
  const taskTitleDisplay = document.getElementById('task-title-display');
  const taskTitleInput = document.getElementById('task-title-input');
  const editTaskBtn = document.getElementById('edit-task-btn');
  const backToHomeBtn = document.getElementById('back-to-home-btn');
  const deleteTaskBtn = document.getElementById('delete-task-btn');
  const addNewLinkBtn = document.getElementById('add-new-link-btn');

  // Link/Note Edit Elements
  const linkViewTitle = document.getElementById('link-view-title');
  const backToDetailBtn = document.getElementById('back-to-detail-btn');
  const editUrl = document.getElementById('edit-url');
  const editNote = document.getElementById('edit-note');
  const saveLinkBtn = document.getElementById('save-link-btn');
  const deleteLinkBtn = document.getElementById('delete-link-btn');

  // Application State
  let currentTasks = [];
  let activeTaskId = null;
  let activeLinkIndex = null; 
  let isAddingTask = false;
  let isEditingTaskName = false;
  
  // Drag and Drop State
  let draggedTaskId = null;
  let draggedLinkIndex = null;

  // --- DATA MANAGEMENT ---
  const loadData = () => {
    chrome.storage.local.get(['tasks'], (result) => {
      currentTasks = result.tasks || [];
      renderHome();
      if (activeTaskId) renderDetail(); 
    });
  };

  const saveData = (callback) => {
    chrome.storage.local.set({ tasks: currentTasks }, () => {
      loadData();
      if (callback) callback();
    });
  };

  // --- RENDERERS ---
  const renderHome = () => {
    taskList.innerHTML = '';
    currentTasks.forEach(task => {
      const div = document.createElement('div');
      div.className = 'task-item';
      div.textContent = task.title;
      div.onclick = () => openTask(task.id);
      
      // Drag & Drop for Tasks
      div.draggable = true;
      div.ondragstart = (e) => {
        draggedTaskId = task.id;
        e.dataTransfer.effectAllowed = 'move';
        div.classList.add('dragging');
      };
      div.ondragend = () => {
        div.classList.remove('dragging');
        draggedTaskId = null;
      };
      div.ondragover = (e) => {
        e.preventDefault();
        div.classList.add('drag-over');
      };
      div.ondragleave = () => div.classList.remove('drag-over');
      div.ondrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        div.classList.remove('drag-over');
        if (draggedTaskId && draggedTaskId !== task.id) {
          const fromIndex = currentTasks.findIndex(t => t.id === draggedTaskId);
          const toIndex = currentTasks.findIndex(t => t.id === task.id);
          const [draggedItem] = currentTasks.splice(fromIndex, 1);
          currentTasks.splice(toIndex, 0, draggedItem);
          saveData();
        }
      };

      taskList.appendChild(div);
    });
  };

  const renderDetail = () => {
    const task = currentTasks.find(t => t.id === activeTaskId);
    if (!task) return goHome();

    isEditingTaskName = false;
    taskTitleDisplay.classList.remove('hidden');
    taskTitleInput.classList.add('hidden');
    editTaskBtn.textContent = '✎';
    editTaskBtn.style.color = 'var(--text-muted)';
    
    taskTitleDisplay.textContent = task.title;
    linkList.innerHTML = '';

    task.links.forEach((itemObj, index) => {
      const card = document.createElement('div');
      card.className = 'link-card';
      
      // Drag & Drop for Links/Notes
      card.draggable = true;
      card.ondragstart = (e) => {
        draggedLinkIndex = index;
        e.dataTransfer.effectAllowed = 'move';
        card.classList.add('dragging');
      };
      card.ondragend = () => {
        card.classList.remove('dragging');
        draggedLinkIndex = null;
      };
      card.ondragover = (e) => {
        e.preventDefault();
        card.classList.add('drag-over');
      };
      card.ondragleave = () => card.classList.remove('drag-over');
      card.ondrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        card.classList.remove('drag-over');
        if (draggedLinkIndex !== null && draggedLinkIndex !== index) {
          const [draggedItem] = task.links.splice(draggedLinkIndex, 1);
          task.links.splice(index, 0, draggedItem);
          saveData();
        }
      };

      // Render URL if it exists
      if (itemObj.url && itemObj.url.trim() !== '') {
        const a = document.createElement('a');
        a.className = 'link-url';
        const finalUrl = itemObj.url.startsWith('http') ? itemObj.url : 'https://' + itemObj.url;
        a.href = finalUrl;
        a.textContent = itemObj.url;
        
        // Left-click: Same tab + close popup | Ctrl/Cmd+Click: New background tab + keep popup open
        a.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();

          if (e.ctrlKey || e.metaKey) {
            chrome.tabs.create({ url: finalUrl, active: false });
          } else {
            chrome.tabs.update({ url: finalUrl }, () => {
              window.close();
            });
          }
        };

        // Prevent middle-click autoscroll icon on Windows/Linux
        a.onmousedown = (e) => {
          if (e.button === 1) {
            e.preventDefault();
            e.stopPropagation();
          }
        };

        // Middle-click: New background tab + keep popup open
        a.onauxclick = (e) => {
          if (e.button === 1) {
            e.preventDefault();
            e.stopPropagation();
            chrome.tabs.create({ url: finalUrl, active: false });
          }
        };

        card.appendChild(a);
      }

      // Render Note if it exists
      if (itemObj.note && itemObj.note.trim() !== '') {
        const p = document.createElement('p');
        p.className = 'link-note';
        p.textContent = itemObj.note;
        
        if (!itemObj.url || itemObj.url.trim() === '') {
          p.style.borderTop = 'none';
          p.style.paddingTop = '0';
          p.style.color = 'var(--text-main)';
          p.style.fontSize = '14px';
        }
        card.appendChild(p);
      }

      card.onclick = () => openLinkEditor(index);
      linkList.appendChild(card);
    });
  };

  // --- NAVIGATION ---
  const openTask = (id) => {
    activeTaskId = id;
    renderDetail();
    homeView.className = 'view hidden-left';
    detailView.className = 'view active';
    linkEditView.className = 'view hidden-right'; 
  };

  const goHome = () => {
    activeTaskId = null;
    detailView.className = 'view hidden-right';
    homeView.className = 'view active';
  };

  const openLinkEditor = (index) => {
    activeLinkIndex = index;
    const task = currentTasks.find(t => t.id === activeTaskId);
    
    if (index === null) {
      linkViewTitle.textContent = 'Add Item';
      editUrl.value = '';
      editNote.value = '';
      deleteLinkBtn.style.display = 'none';
    } else {
      linkViewTitle.textContent = 'Edit Item';
      const item = task.links[index];
      editUrl.value = item.url || '';
      editNote.value = item.note || '';
      deleteLinkBtn.style.display = 'block';
    }
    detailView.className = 'view hidden-left';
    linkEditView.className = 'view active';
  };

  const goBackToDetail = () => {
    linkEditView.className = 'view hidden-right';
    detailView.className = 'view active';
  };

  // --- EVENT LISTENERS ---
  
  // 1. Home FAB Logic
  showNewTaskBtn.onclick = () => {
    isAddingTask = !isAddingTask;
    if (isAddingTask) {
      newTaskContainer.classList.remove('collapsed');
      showNewTaskBtn.style.transform = 'rotate(45deg)'; 
      newTaskTitle.focus();
    } else {
      newTaskContainer.classList.add('collapsed');
      showNewTaskBtn.style.transform = 'rotate(0deg)';
    }
  };

  const submitNewTask = () => {
    const title = newTaskTitle.value.trim();
    if (!title) return;
    currentTasks.push({ id: Date.now(), title: title, links: [] });
    newTaskTitle.value = '';
    isAddingTask = false;
    newTaskContainer.classList.add('collapsed');
    showNewTaskBtn.style.transform = 'rotate(0deg)';
    saveData();
  };
  addTaskBtn.onclick = submitNewTask;
  newTaskTitle.addEventListener('keypress', (e) => { if (e.key === 'Enter') submitNewTask(); });

  // 2. Task Details Logic
  backToHomeBtn.onclick = goHome;
  
  deleteTaskBtn.onclick = () => {
    currentTasks = currentTasks.filter(t => t.id !== activeTaskId);
    saveData(() => goHome());
  };
  
  editTaskBtn.onclick = () => {
    if (!isEditingTaskName) {
      isEditingTaskName = true;
      taskTitleDisplay.classList.add('hidden');
      taskTitleInput.classList.remove('hidden');
      taskTitleInput.value = currentTasks.find(t => t.id === activeTaskId).title;
      taskTitleInput.focus();
      
      editTaskBtn.textContent = '✔';
      editTaskBtn.style.color = 'var(--accent)';
    } else {
      const newTitle = taskTitleInput.value.trim();
      if (newTitle) {
        const task = currentTasks.find(t => t.id === activeTaskId);
        task.title = newTitle;
        saveData(); 
      } else {
        renderDetail(); 
      }
    }
  };
  taskTitleInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') editTaskBtn.click(); });

  addNewLinkBtn.onclick = () => openLinkEditor(null);

  // 3. Link/Note Editor Logic
  backToDetailBtn.onclick = goBackToDetail;
  
  saveLinkBtn.onclick = () => {
    const url = editUrl.value.trim();
    const note = editNote.value.trim();
    
    if (!url && !note) return;

    const task = currentTasks.find(t => t.id === activeTaskId);
    if (activeLinkIndex === null) {
      task.links.push({ url, note });
    } else {
      task.links[activeLinkIndex] = { url, note };
    }
    saveData(() => goBackToDetail());
  };

  deleteLinkBtn.onclick = () => {
    const task = currentTasks.find(t => t.id === activeTaskId);
    task.links.splice(activeLinkIndex, 1);
    saveData(() => goBackToDetail());
  };

  // Init
  loadData();
});