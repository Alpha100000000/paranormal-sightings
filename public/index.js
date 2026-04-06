const sightingForm = document.getElementById("sighting-form");
const editIdInput = document.getElementById("edit-id");
const titleInput = document.getElementById("title");
const locationInput = document.getElementById("location");
const categoryInput = document.getElementById("category");
const descriptionInput = document.getElementById("description");
const imageUpload = document.getElementById("imageUpload");
const storiesContainer = document.getElementById("stories-container");
const filterCategory = document.getElementById("filter-category");
const searchInput = document.getElementById("search-input");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const storyModal = document.getElementById("story-modal");
const modalBody = document.getElementById("modal-body");
const modalCloseBtn = document.getElementById("modal-close-btn");

let stories = [];

async function fetchStories() {
  try {
    const response = await fetch("/api/sightings");
    if (!response.ok) {
      throw new Error("Failed to fetch stories");
    }
    stories = await response.json();
    renderStories();
  } catch (error) {
    console.error("Error fetching stories:", error);
    storiesContainer.innerHTML = `<p class="empty-message">Could not load stories.</p>`;
  }
}

function resetForm() {
  sightingForm.reset();
  editIdInput.value = "";
  submitBtn.textContent = "Submit Story";
  cancelEditBtn.classList.add("hidden");
}

function getFilteredStories() {
  const selectedCategory = filterCategory.value;
  const searchText = searchInput.value.trim().toLowerCase();

  return stories.filter((story) => {
    const matchesCategory =
      selectedCategory === "All" || story.category === selectedCategory;

    const matchesSearch =
      story.title.toLowerCase().includes(searchText) ||
      story.location.toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });
}

function openModal(storyId) {
  const story = stories.find((item) => item.id === storyId);
  if (!story) return;

  modalBody.innerHTML = `
    <h2>${story.title}</h2>
    <div class="story-meta">
      <strong>Location:</strong> ${story.location} |
      <strong>Category:</strong> ${story.category} |
      <strong>Posted:</strong> ${story.date}
    </div>
    <p>${story.description}</p>
    <p class="likes-text"><strong>Likes:</strong> ${story.likes}</p>
    ${
      story.image
        ? `<img src="${story.image}" alt="Paranormal evidence" class="modal-image">`
        : ""
    }
    <div class="comments-section">
      <h3 class="comments-title">Comments</h3>
      <div class="comment-list">
        ${
          story.comments.length
            ? story.comments
                .map((comment) => `<div class="comment-item">${comment}</div>`)
                .join("")
            : `<p class="empty-message">No comments yet...</p>`
        }
      </div>
    </div>
  `;

  storyModal.classList.remove("hidden");
}

function closeModal() {
  storyModal.classList.add("hidden");
}

function renderStories() {
  const filteredStories = getFilteredStories();
  storiesContainer.innerHTML = "";

  if (filteredStories.length === 0) {
    storiesContainer.innerHTML = `<p class="empty-message">No stories found...</p>`;
    return;
  }

  filteredStories.forEach((story) => {
    const shortDescription =
      story.description.length > 140
        ? `${story.description.slice(0, 140)}...`
        : story.description;

    const storyCard = document.createElement("div");
    storyCard.className = "story-card";

    storyCard.innerHTML = `
      <h3>${story.title}</h3>
      <div class="story-meta">
        <strong>Location:</strong> ${story.location} |
        <strong>Category:</strong> ${story.category} |
        <strong>Posted:</strong> ${story.date}
      </div>

      <p>${shortDescription}</p>

      ${story.image ? `<img src="${story.image}" alt="Uploaded evidence" class="story-image">` : ""}

      <div class="likes-text">❤️ ${story.likes} like${story.likes === 1 ? "" : "s"}</div>

      <div class="story-actions">
        <button class="action-btn view-btn" data-action="view" data-id="${story.id}">View Full Story</button>
        <button class="action-btn like-btn" data-action="like" data-id="${story.id}">Like</button>
        <button class="action-btn edit-btn" data-action="edit" data-id="${story.id}">Edit</button>
        <button class="action-btn delete-btn" data-action="delete" data-id="${story.id}">Delete</button>
      </div>

      <div class="comments-section">
        <h4 class="comments-title">Comments</h4>
        <form class="comment-form" data-id="${story.id}">
          <input
            type="text"
            class="comment-input"
            placeholder="Add a comment..."
            required
          />
          <button type="submit" class="comment-btn">Post</button>
        </form>

        <div class="comment-list">
          ${
            story.comments.length
              ? story.comments
                  .slice(-3)
                  .reverse()
                  .map((comment) => `<div class="comment-item">${comment}</div>`)
                  .join("")
              : `<p class="empty-message">No comments yet...</p>`
          }
        </div>
      </div>
    `;

    storiesContainer.appendChild(storyCard);
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }

    const reader = new FileReader();

    reader.onload = function () {
      resolve(reader.result);
    };

    reader.onerror = function () {
      reject(new Error("Failed to read image file."));
    };

    reader.readAsDataURL(file);
  });
}

sightingForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const location = locationInput.value.trim();
  const category = categoryInput.value;
  const description = descriptionInput.value.trim();

  if (!title || !location || !category || !description) {
    alert("Please fill in all required fields.");
    return;
  }

  try {
    const editId = editIdInput.value;
    const file = imageUpload.files[0];
    const imageData = file ? await fileToBase64(file) : null;

    if (editId) {
      const response = await fetch(`/api/sightings/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          location,
          category,
          description,
          image: imageData || "__KEEP_EXISTING__"
        })
      });

      if (!response.ok) {
        throw new Error("Failed to update story");
      }
    } else {
      const response = await fetch("/api/sightings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          location,
          category,
          description,
          image: imageData
        })
      });

      if (!response.ok) {
        throw new Error("Failed to create story");
      }
    }

    resetForm();
    fetchStories();
  } catch (error) {
    console.error("Error saving story:", error);
    alert("There was a problem saving the story.");
  }
});

cancelEditBtn.addEventListener("click", resetForm);
filterCategory.addEventListener("change", renderStories);
searchInput.addEventListener("input", renderStories);

storiesContainer.addEventListener("click", async function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const storyId = Number(button.dataset.id);
  const story = stories.find((item) => item.id === storyId);

  if (!story) return;

  try {
    if (action === "view") {
      openModal(storyId);
      return;
    }

    if (action === "like") {
      const response = await fetch(`/api/sightings/${storyId}/like`, {
        method: "POST"
      });

      if (!response.ok) {
        throw new Error("Failed to like story");
      }

      fetchStories();
      return;
    }

    if (action === "edit") {
      editIdInput.value = story.id;
      titleInput.value = story.title;
      locationInput.value = story.location;
      categoryInput.value = story.category;
      descriptionInput.value = story.description;
      submitBtn.textContent = "Update Story";
      cancelEditBtn.classList.remove("hidden");
      window.location.hash = "upload";
      return;
    }

    if (action === "delete") {
      const response = await fetch(`/api/sightings/${storyId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Failed to delete story");
      }

      if (Number(editIdInput.value) === storyId) {
        resetForm();
      }

      fetchStories();
    }
  } catch (error) {
    console.error("Error handling action:", error);
    alert("There was a problem with that action.");
  }
});

storiesContainer.addEventListener("submit", async function (event) {
  const commentForm = event.target.closest(".comment-form");
  if (!commentForm) return;

  event.preventDefault();

  const storyId = Number(commentForm.dataset.id);
  const commentInput = commentForm.querySelector(".comment-input");
  const commentText = commentInput.value.trim();

  if (!commentText) return;

  try {
    const response = await fetch(`/api/sightings/${storyId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        comment: commentText
      })
    });

    if (!response.ok) {
      throw new Error("Failed to add comment");
    }

    fetchStories();
  } catch (error) {
    console.error("Error adding comment:", error);
    alert("There was a problem adding the comment.");
  }
});

modalCloseBtn.addEventListener("click", closeModal);

storyModal.addEventListener("click", function (event) {
  if (event.target === storyModal) {
    closeModal();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !storyModal.classList.contains("hidden")) {
    closeModal();
  }
});

fetchStories();