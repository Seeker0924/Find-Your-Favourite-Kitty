class CatSwiper {
    constructor() {
        this.cats = [];
        this.currentIndex = 0;
        this.likedCats = [];
        this.cardStack = document.getElementById('cardStack');
        this.swipeView = document.getElementById('swipeView');
        this.summaryView = document.getElementById('summaryView');
        this.counter = document.getElementById('counter');
        this.restartBtn = document.getElementById('restartBtn');

        this.init();
    }

    async init() {
        await this.fetchCats();
        this.renderCards();
        this.setupEventListeners();
    }

    async fetchCats() {
        try {
            // Fetch 15 random cat images from Cataas
            const catCount = 15;
            this.cats = [];

            // Generate unique URLs with timestamp to get different random cats
            for (let i = 0; i < catCount; i++) {
                const timestamp = Date.now() + i;
                this.cats.push({
                    id: i,
                    url: `https://cataas.com/cat?width=400&height=500&t=${timestamp}`,
                    liked: false,
                });
            }

            this.updateCounter();
        } catch (error) {
            console.error('Error fetching cats:', error);
        }
    }

    renderCards() {
        this.cardStack.innerHTML = '';

        // Render the current and next cards for visual effect
        for (let i = 0; i < Math.min(2, this.cats.length - this.currentIndex); i++) {
            const cat = this.cats[this.currentIndex + i];
            const card = document.createElement('div');
            card.className = 'card';
            card.style.zIndex = 100 - i;
            card.style.transform = `scale(${1 - i * 0.05}) translateY(${i * 10}px)`;

            const img = document.createElement('img');
            img.src = cat.url;
            img.alt = `Cat ${this.currentIndex + i + 1}`;
            img.onerror = () => {
                img.src = 'https://cataas.com/cat?width=400&height=500';
            };

            card.appendChild(img);
            this.cardStack.appendChild(card);

            if (i === 0) {
                this.setupCardGestures(card);
            }
        }

        this.updateCounter();
    }

    setupCardGestures(card) {
        let isDragging = false;
        let startX = 0;
        let currentX = 0;
        const threshold = 100;

        const onStart = (clientX) => {
            isDragging = true;
            startX = clientX;
            currentX = 0;
        };

        const onMove = (clientX) => {
            if (!isDragging) return;
            currentX = clientX - startX;
            const rotate = (currentX / 100) * 10;
            card.style.transform = `translateX(${currentX}px) rotate(${rotate}deg)`;
        };

        const onEnd = () => {
            if (!isDragging) return;
            isDragging = false;

            if (Math.abs(currentX) > threshold) {
                this.swipeCard(currentX > 0 ? 'right' : 'left', card);
            } else {
                card.style.transform = '';
            }
        };

        // Touch events
        card.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX));
        card.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX));
        card.addEventListener('touchend', onEnd);

        // Mouse events
        card.addEventListener('mousedown', (e) => onStart(e.clientX));
        document.addEventListener('mousemove', (e) => onMove(e.clientX));
        document.addEventListener('mouseup', onEnd);
    }

    swipeCard(direction, card) {
        const cat = this.cats[this.currentIndex];

        card.classList.add(direction === 'right' ? 'exit-right' : 'exit-left');
        
        // Only add to likedCats if swiped RIGHT
        if (direction === 'right') {
            this.likedCats.push(cat);
        }

        setTimeout(() => {
            this.currentIndex++;
            if (this.currentIndex >= this.cats.length) {
                this.showSummary();
            } else {
                this.renderCards();
            }
        }, 500);
    }

    updateCounter() {
        const remaining = this.cats.length - this.currentIndex;
        this.counter.textContent = `${this.currentIndex + 1} / ${this.cats.length}`;
    }

    showSummary() {
        this.swipeView.classList.add('hidden');
        this.summaryView.classList.remove('hidden');

        document.getElementById('likeCount').textContent = `Liked ${this.likedCats.length} cat${this.likedCats.length !== 1 ? 's' : ''}`;

        const container = document.getElementById('likedCatsContainer');
        container.innerHTML = '';

        if (this.likedCats.length === 0) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: white;">No liked cats yet!</p>';
        } else {
            this.likedCats.forEach((cat) => {
                const item = document.createElement('div');
                item.className = 'liked-cat-item';
                const img = document.createElement('img');
                img.src = cat.url;
                img.alt = 'Liked cat';
                img.onerror = () => {
                    img.src = 'https://cataas.com/cat?width=400&height=500';
                };
                item.appendChild(img);
                container.appendChild(item);
            });
        }
    }

    restart() {
        this.cats = [];
        this.currentIndex = 0;
        this.likedCats = [];
        this.swipeView.classList.remove('hidden');
        this.summaryView.classList.add('hidden');
        this.init();
    }

    setupEventListeners() {
        this.restartBtn.addEventListener('click', () => this.restart());
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new CatSwiper();
});
