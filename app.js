async function call(endpoint) {
  try {
    const res = await fetch(
      `https://www.thecocktaildb.com/api/json/v1/1/${endpoint}`
    );
    const data = await res.json();
    return data.drinks;
  } catch (error) {
    console.error("Error fetching data:", error);
  }
}

// Defualt page before search
call(`search.php?s=c`).then((data) => {
  showSearchedDrinks(data);
});

// Get value on button click
document.querySelector(".btn-search").addEventListener("click", (e) => {
  e.preventDefault();
  const searchValue = document.getElementById("search-input").value;
  document.getElementById("search-input").value = "";
  call(`search.php?s=${searchValue}`).then((data) => {
    showSearchedDrinks(data);
  });
});

// Add to cart button handler
function addToCart(btn) {
  handleAddtoCart(btn.dataset.id, btn.dataset.img, btn.dataset.title);
}

// Display products
const showSearchedDrinks = (drinks) => {
  const drinksContainer = document.getElementById("drinks-container");
  drinksContainer.innerHTML = "";
  if (!drinks) {
    drinksContainer.innerHTML = "<h2>No drinks found. Please try again!</h2>";
    return;
  }
  drinks.forEach((drink) => {
    const drinkDiv = document.createElement("div");
    drinkDiv.classList.add("drink");
    drinkDiv.innerHTML = `
        <div class="card align-items-center justify-content-evenly" style="width: 20rem; height: 100%;">
        <img src="${drink.strDrinkThumb}" class="card-img-top" alt="${
      drink.strDrink
    }" />
        <div class="card-body align-self-evenly justify-content-evenly">
            <h5 class="card-title">${drink.strDrink}</h5>
            <h6 class="card-subtitle mb-2 text-body-secondary">${
              drink.strCategory
            }</h6>
            <p class="card-text">Instruction : ${drink.strInstructions.slice(
              0,
              15
            )}...</p>
            <div>
            <!-- Button trigger modal -->
            <button
                type="button"
                class="btn btn-primary detail-page-open"
                data-bs-toggle="modal"
                data-bs-target="#details_page"
                data-id="${drink.idDrink}"
                >
                Details
            </button>
            <button
                type="button"
                class="btn btn-primary add-to-cart-event"
                data-img="${drink.strDrinkThumb}"
                data-title="${drink.strDrink}" 
                data-id="${drink.idDrink}"
                >
                Add to Cart
            </button>
            </div>
        </div>
    `;
    drinksContainer.appendChild(drinkDiv);
  });
};

const getIDproduct = document.getElementById("drinks-container");
const getIDcart = document.getElementById("cart-drinks");
const getIDmeals = document.getElementById("drinks-container");

// Add to cart from modal functionality
document.addEventListener("click", (event) => {
  if (event.target.classList.contains("add-to-cart-event")) {
    const btn = event.target;
    addToCart(btn);
  }
});

// Remove from cart functionality
let count = 0;
getIDcart.addEventListener("click", (event) => {
  if (event.target.classList.contains("btn-close")) {
    const card = event.target.closest(".card");
    const quantityText = card.querySelector(`[class*="quantity-"]`).innerHTML;
    const quantity = parseInt(quantityText.replace("Quantity : ", ""));
    card.remove();
    count -= quantity;
    document.getElementById("total-drinks").innerText = count;
  }
});

// Add to cart functionality
const handleAddtoCart = (id, img, title) => {
  const cartContainer = document.getElementById("cart-drinks");
  const existingItem = cartContainer.querySelector(`[data-id="${id}"]`);
  if (count + 1 >= 8) {
    alert("Maximum drinks limit reached");
  } else {
    if (existingItem) {
      let prevQ = parseInt(
        existingItem.querySelector(`.quantity-${id}`).innerHTML.slice(10)
      );
      const newQ = prevQ + 1;
      existingItem.querySelector(
        `.quantity-${id}`
      ).innerHTML = `Quantity : ${newQ}`;
    } else {
      const cartDiv = document.createElement("div");
      cartDiv.innerHTML = `
        <div class="card mb-3" data-id="${id}" style="width: 340px;">
            <div class="row g-0">
                <div class="col-4">
                <img src="${img}" class="img-fluid rounded-start" alt="${title}">
                </div>
                <div class="col-6">
                    <div class="card-body">
                        <h5 class="card-title">${title.slice(0, 20)}</h5>
                        <p class="card-text quantity-${id}">Quantity : 1</p>
                    </div>
                </div>
                <div class="col-2 d-flex align-items-center">
                    <button type="button" class="btn-close" aria-label="Close"></button>
                </div>
            </div>
        </div>
    `;
      cartContainer.appendChild(cartDiv);
    }
    count += 1;
    document.getElementById("total-drinks").innerText = count;
  }
};

// Get meal ID on button click
getIDmeals.addEventListener("click", (event) => {
  if (event.target.classList.contains("detail-page-open")) {
    const btn = event.target;
    // console.log(call(`lookup.php?i=${btn.dataset.id}`));

    call(`lookup.php?i=${btn.dataset.id}`).then((data) => {
      modalInfo(data[0]);
    });
  }
});

// Modal information display
const modalInfo = (data) => {
  console.log(data);
  const page_label = document.getElementById("details_pageLabel");
  const body = document.getElementById("modal-body");
  const footer = document.getElementById("modal-footer-content");
  const reqTable = document.getElementById("requirement-table");
  page_label.innerText = data.strDrink;
  body.innerHTML = `
        <div class="text-center">
          <img src="${data.strDrinkThumb}" class="img-fluid mb-3" alt="${data.strDrink}" style="max-height: 300px;"/>
        </div>
        <p><strong>Category:</strong> ${data.strCategory}</p>
        <p><strong>Alcoholic:</strong> ${data.strAlcoholic}</p>
        <p><strong>Glass:</strong> ${data.strGlass}</p>
        <p><strong>Making Instruction:</strong> <br>${data.strInstructions}</p>
      `;
  for (let i = 1; i <= 20; i++) {
    const ingredient = data[`strIngredient${i}`];
    const measure = data[`strMeasure${i}`];
    if (ingredient && ingredient.trim() != "") {
      const tr = document.createElement("tr");
      tr.innerHTML = `
            <td>${ingredient}</td>
            <td>${measure}</td>
          `;
      reqTable.appendChild(tr);
    } else {
      break;
    }
  }
  footer.innerHTML = `
        <button class="btn btn-primary add-to-cart-event"
          data-img="${data.strDrinkThumb}"
          data-title="${data.strDrink}" 
          data-id="${data.idDrink}"
        >
          Add to Cart
        </button>
      `;
};
