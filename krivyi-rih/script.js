        // Функція для екранування, захист від XSS атак
       const esc = s => String(s ?? '').replace(/[&<>"']/g,
            c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
       
       
       const supabaseUrl = "https://kvnivreuwjgxqekaswed.supabase.co";
        const supabaseKey = "sb_publishable_lFliydUt3DSoAuntl79FdA_zHUVZpga";

        
        let supabaseClient = null;
        if (window.supabase) {
            supabaseClient = window.supabase.createClient(
                supabaseUrl,
                supabaseKey
            );
        }



        let tutors = [];
        let selectedCategory = "all";
        let selectedCity = "";
          
            
        async function loadTutors() {
           

            let data = null;
            let error = null;

            if (supabaseClient) {
                const resuit = await supabaseClient
                    .from("tutors")
                    .select("*")
                    .eq("approved", true);
                data = resuit.data;
                error = resuit.error;
            } else {
                error = "Бібліотека Supabase не завантажена. Використовується локальна резервна копія.";
            }





            if (error) {
                console.error("Супербаза НЕДОСТУПНА:", error);

                // Використаємо локальну резервну копію
                if (Array.isArray(window.backupTutors)) {
                    tutors = [...window.backupTutors];
                    console.log(
                        "Завантажено локальну резервну копію Анкет:",
                        tutors.length
                    );
                } else {
                    console.error("Резервні анкети не знайдено");
                    return;
                }
            } else {
                // Якщо дані успішно отримані з Supabase, використовуємо їх
            
            tutors = data;
            }

            
            // Сортування за преміумом, містом і рейтингом
                tutors.sort((a, b) => {
                    const premiumPriority =
                        Number(!!b.isPremium) - Number(!!a.isPremium);
                
                    if (premiumPriority !== 0) return premiumPriority;
                
                    const cityPriority =
                        Number(b.city === currentCity) -
                        Number(a.city === currentCity);
                
                    if (cityPriority !== 0) return cityPriority;
                
                    return (b.rating ?? 0) - (a.rating ?? 0);
                });
                
            renderTutors();

        }
            

        
        
        
        
        

        function filterTutors(category) {
            selectedCategory = category;
            applyFilters();
        }

        function selectByCity() {//фушкція пошуку міста
            selectedCity = document
                .getElementById("citySearch")
                .value
                .toLowerCase()
                .trim();

            applyFilters();
        }
            //функція застосування фільтрів
        function applyFilters() {
            document.querySelectorAll(".tutor-card").forEach(card => {

                const category = card.dataset.category;

                const city = card
                    .querySelector(".tutor-city")
                    .textContent
                    .toLowerCase();

                const categoryMatch =
                    selectedCategory === "all" ||
                    category === selectedCategory;

                const cityMatch =
                    selectedCity === "" ||
                    city.includes(selectedCity);

                card.style.display =
                    categoryMatch && cityMatch ? "" : "none";
            });
        }

        function selectAllCities() {
            document.getElementById('citySearch').value = "";
            selectedCity = "";
            applyFilters();
        }

      
                


            
        const tutorGrid = document.getElementById("tutorGrid");
        const categoryNames = {
            ukrainian: "Українська мова",
            ukrainianLiterature: "Українська література",
            english: "Англійська мова",
            german: "Німецька мова",
            polish: "Польська мова",
            french: "Французька мова",
            mathematics: "Математика",
            "physics": "Фізика",
            "chemistry": "Хімія",
            "biology": "Біологія",
            "geography": "Географія",
            "history": "Історія",
            "informatics": "Інформатика",
            "primary-school": "Початкові класи",
            "painting": "Малювання",
            "music": "Музика",
            "others": "Інше",
            "psychologist": "Послуги психолога",
            "speech-therapist": "Послуги логопеда",
            "defectologist": "Послуги дефектолога",
            
        };

        const currentCity = "Кривий Ріг"; //поточне місто, яке буде підставлятися в шаблоні

        function renderTutors() {

            tutorGrid.innerHTML = "";

            tutors.filter(tutor => tutor.online || tutor.city === currentCity)
            .forEach(tutor => {
                

                tutorGrid.innerHTML += `
                    <div class="tutor-card ${tutor.isPremium ? 'premium' : ''}"
                        data-category="${esc(tutor.category)}"
                        onclick="openTutorModal(${tutor.id})">

                        <img src="${esc(tutor.photo)}"
                            alt="${esc(tutor.name)}"
                            onerror="this.onerror=null; this.src='images/default.jpeg';"> 
                            
                        <div class="tutor-name-row">
                            <h3>${esc(tutor.name)}</h3>
                            ${tutor.isPremium ? `<span class="badge-top">TOP</span>` : ""}
                        </div>

                        <p>🖋️${categoryNames[tutor.category] || tutor.category}</p>
                        <p class="tutor-description">📜${esc(tutor.description) || 'Надання професійних послуг в нашому місті'}</p>

                        <p>⭐${tutor.rating ?? "Новий"}
                        (${tutor.reviews ?? 0} відгуків)
                        </p>

                        <p>
                            🏆${esc(tutor.experience)} років досвіду
                        </p>

                        <p>📚 Формат занять:
                            ${[
                                tutor.online ? "💻 Онлайн" : "",
                                tutor.at_home ? "🏠 У фахівця" : "",
                                tutor.visit_student ? "🚗 Виїзд фахівця" : ""
                            ].filter(Boolean).join(".")}
                        </p>

                        <p>💰${esc(tutor.price) || 'Ціна не вказана'}</p>

                        <p class="tutor-city">📍${esc(tutor.city)}</p>
                            
                        <a class="call-btn"
                            href="tel:${esc(tutor.phone)}" 
                            onclick="event.stopPropagation()">
                            📞Подзвонити
                        </a>

                        
                        
                        ${tutor.page ? `
                        <a class="premium-btn"
                        target="_blank"
                        rel="noopener noreferrer"
                        href="${tutor.page}"
                        onclick="event.stopPropagation()">
                        Деталі:
                         </a>
                        ` : ""}
                        

                            
                    </div>
                `; 
            });

            
        }

        
      
        



        loadTutors(); //рендерить список tytor;
        
        

          



        // Логіка модального вікна
        const modal = document.getElementById("tutorModal");

        function openTutorModal(id) {
            // Знаходимо репетитора в масиві за id
            const tutor = tutors.find(m => m.id === id);
            if (!tutor) return;

            // Отримуємо зрозумілу назву категорії зі словника categoryNames
            const categoryTitle = categoryNames[tutor.category] || tutor.profession || tutor.category;

            // Заповнюємо дані в модалці
            document.getElementById("modalName").textContent = tutor.name;
            document.getElementById("modalId").textContent = "🆔 " + tutor.id;
            document.getElementById("modalProfession").textContent = "🖋️ " + categoryTitle; // 👈 Вже не буде undefined!
            document.getElementById("modalExperience").textContent = "🏆 Досвід: " + tutor.experience + " років";
            document.getElementById("modalCity").textContent = "📍 " + tutor.city;
            document.getElementById("modalDescription").textContent = tutor.description || "Опис відсутній.";
            const format = [
                tutor.online ? "💻 Онлайн" : "",
                tutor.at_home ? "🏠 У фахівця" : "",
                tutor.visit_student ? "🚗 Виїзд фахівця" : ""
            ].filter(Boolean).join(".");

            document.getElementById("modalFormat").textContent =
            "📚 Формат занять: " + (format || "Не вказано");

            document.getElementById("modalPrice").textContent =
            tutor.price ? "💰 " + tutor.price : "💰 Ціна не вказана";
            

            document.getElementById("modalCallBtn").href = "tel:" + tutor.phone;
            
            const photoEl = document.getElementById("modalPhoto");
            photoEl.src = tutor.photo || 'images/default.jpeg';
            photoEl.onerror = () => { photoEl.src = 'images/default.jpeg'; };

            // Відкриваємо вікно
            modal.showModal();
        }

        function closeTutorModal() {
            modal.close();
        }

        // Закриття при кліку на вільну частину екрана (на затемнений фон backdrop)
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.close();
            }
        });




         //робота блоку ФАК
        function toggleFAQ(question) {

            let answer = question.nextElementSibling;

            //перевіряємо чи саме ця відповідь відкрита
            let isOpen = answer.classList.contains('open');

            //закриваємо всі інші відповіді
            document.querySelectorAll('.faq-answer').forEach(ans => {
                if (ans !== answer) {         
                    ans.classList.remove('open');
                }
            });

            //якщо поточна була відкрита - закриваємо її, якщо закрита - відкриваємо
            answer.classList.toggle('open');
        }


            //посилання блоку вдячності
        const shareButton = document.getElementById("shareCatalogBtn");

        shareButton.addEventListener("click", async () => {
            const shareData = {
                title: "Каталог репетиторів онлайн/офлайн",
                text: "Рекомендую цей каталог репетиторів:",
                url: 'https://pavlenkoyurij-sudo.github.io/tutors/krivyi-rih/index.html'
            };
        
            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                } else {
                    await navigator.clipboard.writeText(shareData.url);
                    alert("Посилання скопійовано!");
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error("Помилка при спробі поділитися:", error);
                }                            
            }
        });           
        


               
           //кнопка повернення догори    
        const btn = document.getElementById("scrollToTopBtn");       
               
               //показує кнопку, коли юзер прокручує сторінку до низу
        window.addEventListener("scroll", () => {
            btn.classList.toggle(
                "show",
                window.scrollY > 300
            );
        });
            

        
                //прокручує сторінку плавно до самого верху при натисканні
        btn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"//забезпечує плавний скролінг
            });
        });


        // керування відгуками
            
            
        const reviewsContainer = document.getElementById("reviewsContainer");
        let currentReviewIndex = 0;
        let allReviews = [];


            //if (window.supabase) {
               // supabaseClient = window.supabase.createClient(
                   // supabaseUrl,
                   // supabaseKey
               // );

                
            //}

            const reviewForm = document.getElementById("reviewForm");

            reviewForm.addEventListener("submit", async function(event) {
                event.preventDefault();

                const authorName = document.getElementById("reviewAuthor").value;
                const reviewText = document.getElementById("reviewText").value;
                const rating = document.getElementById("reviewRating").value;

                const { error } = await supabaseClient
                    .from("reviews")
                    .insert([
                        {
                            tutor_id: null,
                            author_name: authorName,
                            review_text: reviewText,
                            rating: Number(rating),
                            approved: false
                        }
                    ]);

                    if (error) {
                        console.log("Помилка надсилання відгуку:", error);
                        alert ("Не вдалося наділлати відгук. Спробуйте ще раз.");
                        return;
                    }

                    alert("Дякуємо! Ваш відгук надіслано на модерацію.");
                    reviewForm.reset();
            });
            

            async function loadReviews() {

                let data = null;
                let error = null;


                console.log("Supabase client:", supabaseClient);
                if (!supabaseClient) {
                    console.error("Клієнт не створено");
                    return;
                }

                if (supabaseClient) {
                    const result = await supabaseClient
                        .from("reviews")
                        .select("*")
                        
                        .eq("approved", true);

                    console.log("Результат завантаження відгуків:", result.data);
                    console.log("Помилка завантаження відгуків:", result.error);

                    data = result.data;
                    error = result.error;
                } 

                if (error) {
                    console.error("Помилка завантаження відгуків:", error);
                    return;
                }

                allReviews = data;
                currentReviewIndex = 0;//починаємо перегляд з першого відгуку
                renderReviews(data);
            }

            function renderReviews(data) {
                if (!data) return;

                

                reviewsContainer.innerHTML = "";

                allReviews.slice(currentReviewIndex, currentReviewIndex + 2).forEach(review => {
                    reviewsContainer.innerHTML += `
                        <div class="review-card">
                            <h3>${esc(review.author_name)}</h3>
                            <p class="review-rating">
                                ${"⭐".repeat(Number(review.rating))}</p>
                            <p class="review-text">${esc(review.review_text)}</p>
                            <p>${new Date(review.created_at).toLocaleDateString()}</p>
                        </div>
                    `;
                })
            }

            document.getElementById("nextReview").addEventListener("click", function() {
                console.log("Натиснуто наступний");
                if (currentReviewIndex < allReviews.length - 2) {
                    currentReviewIndex++;
                    console.log("Новий індекс:", currentReviewIndex);
                    renderReviews(allReviews);
                }
            });

            document.getElementById("prevReview").addEventListener("click", function() {
                
                if (currentReviewIndex > 0) {
                    currentReviewIndex--;
                   
                    renderReviews(allReviews);
                }
            });

            loadReviews();





            async function sendReview() {

                if (!supabaseClient) {
                    console.error("Supabase client не створено");
                    return;
                }
                const reviewName = document.getElementById("reviewName").value.trim();
                const reviewRating = document.getElementById("reviewRating").value;
                const reviewText = document.getElementById("reviewText").value.trim();

                if (!reviewName || !reviewRating || !reviewText) {
                    alert("Будь ласка, заповніть всі поля форми.");
                    return;
                }

                const { data, error } = await supabaseClient
                    .from("reviews")
                    .insert([
                        {
                            tutor_id: 33,
                            author_name: reviewName,
                            rating: Number(reviewRating),
                            review_text: reviewText,
                            approved: false // Відгук спочатку не схвалений
                        }
                    ]);

                if (error) {
                    console.error("Помилка при надсиланні відгуку:", error);
                    alert("Сталася помилка при надсиланні відгуку. Спробуйте ще раз.");
                    return;
                }

                alert("Дякуємо за ваш відгук! Він буде опублікований після модерації.");

                document.getElementById("reviewName").value = "";
                document.getElementById("reviewRating").value = "";
                document.getElementById("reviewText").value = "";

            }

            sendReviewBtn.addEventListener("click", sendReview);



           

