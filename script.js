
/*1. التصنيفات والبحث عن الوجبات */

const categoryButtons = document.querySelectorAll(".category-btn");
const mealCards = document.querySelectorAll(".meal-card");
const searchInput = document.getElementById("searchInput");

let selectedCategory = "الكل";

function filterMeals() {

    const searchText = searchInput.value.trim().toLowerCase();
    let foundMeals = 0;

    mealCards.forEach(function(card) {

        const mealName = card.querySelector("h3").textContent.trim().toLowerCase();

        const mealDescription = card.querySelector(".meal-info p").textContent.trim().toLowerCase();

        const mealCategory = card.querySelector(".meal-info span").textContent.trim();

        const categoryMatch =
            selectedCategory === "الكل" ||
            selectedCategory === mealCategory;

        const searchMatch =
            mealName.includes(searchText) ||
            mealDescription.includes(searchText) ||
            mealCategory.includes(searchText);

        if (categoryMatch && searchMatch) {

            card.style.display = "";
            foundMeals++;

        } else {

            card.style.display = "none";

        }

    });

    // رسالة عدم وجود وجبات
    let noMealsMessage = document.getElementById("noMealsMessage");

    if (!noMealsMessage) {

        noMealsMessage = document.createElement("p");
        noMealsMessage.id = "noMealsMessage";
        noMealsMessage.textContent = "لا توجد وجبات مطابقة لبحثك.";

        document.querySelector(".meals-grid").appendChild(noMealsMessage);

    }

    if (foundMeals === 0) {

        noMealsMessage.style.display = "block";

    } else {

        noMealsMessage.style.display = "none";

    }

}


// أزرار التصنيفات
categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        selectedCategory = button.dataset.category;

        categoryButtons.forEach(function(btn) {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        filterMeals();

    });

});


// البحث أثناء الكتابة
searchInput.addEventListener("input", function() {

    filterMeals();

});



/* 2. الوضع الليلي مع حفظ الاختيار */

const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {

    document.body.classList.add("dark-mode");
    themeToggle.textContent = "الوضع النهاري";

} else {

    document.body.classList.remove("dark-mode");
    themeToggle.textContent = "الوضع الليلي";

}


themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        localStorage.setItem("theme", "dark");
        themeToggle.textContent = "الوضع النهاري";

    } else {

        localStorage.setItem("theme", "light");
        themeToggle.textContent = "الوضع الليلي";

    }

});



/*  3. سلة الطلبات مع حفظ البيانات */

// قراءة السلة المحفوظة
let cart = [];

try {

    const savedCart = JSON.parse(localStorage.getItem("cart"));

    if (Array.isArray(savedCart)) {
        cart = savedCart.filter(function(item) {
            return item &&
                typeof item.name === "string" &&
                Number.isFinite(item.price) &&
                Number.isInteger(item.quantity) &&
                item.price >= 0 &&
                item.quantity > 0;
        });
    }

} catch (error) {

    cart = [];

}


// عناصر السلة
const addToCartButtons = document.querySelectorAll(".meal-footer button");

const cartItems = document.getElementById("cart-items");

const cartCount = document.getElementById("cart-count");

const subtotalElement = document.getElementById("subtotal");

const taxElement = document.getElementById("tax");

const totalElement = document.getElementById("total");


// دالة حفظ السلة
function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

}


// إضافة وجبة إلى السلة
addToCartButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const mealCard = button.closest(".meal-card");

        const mealName = mealCard.querySelector("h3").textContent.trim();

        const mealPrice = parseFloat(
            mealCard.querySelector(".meal-footer strong")
            .textContent.replace("$", "").trim()
        );

        if (!Number.isFinite(mealPrice)) {
            return;
        }

        const existingItem = cart.find(function(item) {

            return item.name === mealName;

        });

        if (existingItem) {

            existingItem.quantity++;

        } else {

            cart.push({

                name: mealName,
                price: mealPrice,
                quantity: 1

            });

        }

        saveCart();
        displayCart();

    });

});


// زيادة وتقليل كمية الوجبة
cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const itemIndex = Number(button.dataset.index);

    const item = cart[itemIndex];

    if (!item) return;


    // زيادة الكمية
    if (button.dataset.action === "plus") {

        item.quantity++;

    }


    // تقليل الكمية
    else if (button.dataset.action === "minus") {

        item.quantity--;

        // حذف الوجبة عند وصول الكمية إلى صفر
        if (item.quantity === 0) {

            cart.splice(itemIndex, 1);

        }

    }

    saveCart();
    displayCart();

});


// عرض محتويات السلة
function displayCart() {

    cartItems.innerHTML = "";

    let totalQuantity = 0;

    let subtotal = 0;


    cart.forEach(function(item, index) {

        totalQuantity += item.quantity;

        const itemTotal = item.price * item.quantity;

        subtotal += itemTotal;


        const itemElement = document.createElement("div");

        itemElement.className = "cart-item";


        itemElement.innerHTML = `

            <div class="cart-item-info">

                <strong></strong>

                <p></p>

            </div>

            <div class="quantity-controls">

                <button data-action="plus" data-index="${index}">+</button>

                <span>${item.quantity}</span>

                <button data-action="minus" data-index="${index}">−</button>

            </div>

        `;


        // اسم الوجبة
        itemElement.querySelector("strong").textContent = item.name;

        // سعر الوحدة × الكمية
        itemElement.querySelector("p").textContent =
            "$" + item.price.toFixed(2) +
            " × " + item.quantity;


        cartItems.appendChild(itemElement);

    });


    // حساب الضريبة والإجمالي
    const tax = subtotal * 0.10;

    const total = subtotal + tax;


    // تحديث بيانات السلة
    cartCount.textContent = "(" + totalQuantity + ")";

    subtotalElement.textContent = subtotal.toFixed(2) + "$";

    taxElement.textContent = tax.toFixed(2) + "$";

    totalElement.textContent = total.toFixed(2) + "$";


    // إذا كانت السلة فارغة
    if (cart.length === 0) {

        cartItems.innerHTML =
            '<p class="empty-cart">السلة فارغة حالياً</p>';

    }

}



/* 4. تأكيد الطلب وحفظه في LocalStorage */

// قراءة الطلبات المحفوظة
let orders = [];

try {
    const savedOrders = JSON.parse(localStorage.getItem("orders"));

    if (Array.isArray(savedOrders)) {
        orders = savedOrders;
    }
} catch (error) {
    orders = [];
}


// حفظ الطلبات
function saveOrders() {
    localStorage.setItem("orders", JSON.stringify(orders));
}


// تأكيد الطلب
const checkoutBtn = document.getElementById("checkoutBtn");

checkoutBtn.addEventListener("click", function() {

    // التأكد من أن السلة ليست فارغة
    if (cart.length === 0) {
        alert("السلة فارغة! يرجى اختيار وجبة أولاً.");
        return;
    }

    // إدخال اسم العميل
    const customerName = prompt("يرجى إدخال اسم العميل:");

    if (customerName === null || customerName.trim() === "") {
        alert("يرجى إدخال اسم العميل لتأكيد الطلب.");
        return;
    }

    // حساب المجموع والضريبة
    let subtotal = 0;

    cart.forEach(function(item) {
        subtotal += item.price * item.quantity;
    });

    const tax = subtotal * 0.10;
    const total = subtotal + tax;

    // إنشاء طلب جديد
    const newOrder = {
        id: "ORD-" + Date.now(),
        customer: customerName.trim(),
        items: cart.map(function(item) {
            return {
                name: item.name,
                price: item.price,
                quantity: item.quantity
            };
        }),
        subtotal: subtotal,
        tax: tax,
        total: total,
        status: "قيد التحضير",
        date: new Date().toLocaleString("ar")
    };

    // إضافة الطلب إلى قائمة الطلبات
    orders.push(newOrder);

    // حفظ الطلبات
    saveOrders();

    // تفريغ السلة
    cart = [];

    localStorage.removeItem("cart");

    displayCart();

    alert("تم تأكيد طلبك وحفظه بنجاح! شكراً لاختيارك مطعم المذاق الأصيل.");

});





/* 5. حجز الطاولة */

const reservationForm = document.getElementById("reservationForm");

const reservationMessage = document.getElementById("reservationMessage");

// تحميل الحجوزات المحفوظة
let reservations = [];

try {
    const savedReservations = JSON.parse(
        localStorage.getItem("reservations")
    );

    if (Array.isArray(savedReservations)) {
        reservations = savedReservations;
    }
} catch (error) {
    reservations = [];
}

// حفظ الحجوزات
function saveReservations() {
    localStorage.setItem(
        "reservations",
        JSON.stringify(reservations)
    );
}

reservationForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const customerName = document.getElementById("fullname").value.trim();

    const guests = document.getElementById("guests").value;

    const bookingDate = document.getElementById("bookingDate").value;

    if (!customerName || !bookingDate) {
        reservationMessage.textContent = "يرجى تعبئة جميع البيانات.";
        return;
    }

    // إنشاء حجز جديد
    const newReservation = {
        id: "RES-" + Date.now(),
        customer: customerName,
        guests: guests,
        date: bookingDate,
        status: "مؤكد"
    };

    // إضافة الحجز وحفظه
    reservations.push(newReservation);
    saveReservations();

    reservationMessage.textContent =
        "تم استلام طلب الحجز بنجاح يا " +
        customerName + "، عدد الأشخاص: " + guests;

    reservationForm.reset();

});




/* 6. تشغيل الوظائف عند فتح الصفحة */

filterMeals();

displayCart();
