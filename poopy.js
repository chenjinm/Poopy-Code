// Falling Poopy Animation - Using Tenor GIF! 💩✨
class FlyingPoopy {
    constructor() {
        this.container = null;
        this.poopies = [];
        this.animationId = null;
        this.init();
    }

    init() {
        console.log('🚀 Initializing FlyingPoopy...');
        this.createContainer();
        
        console.log('✅ Container created');
        this.loadTenorScript();
        console.log('✅ Tenor script loading...');
        this.createPoopies();
        console.log('✅ Poopies created');
        this.startAnimation();
        console.log('✅ Animation started');
        this.addEventListeners();
        console.log('✅ Event listeners added');
    }

    loadTenorScript() {
        console.log('🔄 Loading Tenor script...');
        
        // Load Tenor embed script if not already loaded
        if (!document.querySelector('script[src="https://tenor.com/embed.js"]')) {
            const script = document.createElement('script');
            script.type = 'text/javascript';
            script.async = true;
            script.src = 'https://tenor.com/embed.js';
            script.onload = () => {
                console.log('✅ Tenor script loaded successfully');
                // Wait a bit for Tenor to initialize
                setTimeout(() => {
                    if (window.TENOR && window.TENOR.processEmbeds) {
                        window.TENOR.processEmbeds();
                        console.log('🔄 Processed existing Tenor embeds');
                    } else {
                        console.log('⚠️ TENOR object not ready yet');
                    }
                }, 1000);
            };
            script.onerror = () => {
                console.error('❌ Failed to load Tenor script');
            };
            document.head.appendChild(script);
        } else {
            console.log('✅ Tenor script already loaded');
            // If script is already loaded, process embeds immediately
            setTimeout(() => {
                if (window.TENOR && window.TENOR.processEmbeds) {
                    window.TENOR.processEmbeds();
                    console.log('🔄 Processed existing Tenor embeds');
                } else {
                    console.log('⚠️ TENOR object not available');
                }
            }, 500);
        }
    }

    createContainer() {
        // Create container for falling GIFs
        this.container = document.createElement('div');
        this.container.id = 'falling-poopy-container';
        this.container.style.position = 'fixed';
        this.container.style.top = '0';
        this.container.style.left = '0';
        this.container.style.width = '100%';
        this.container.style.height = '100%';
        this.container.style.pointerEvents = 'none';
        this.container.style.zIndex = '9999';
        this.container.style.overflow = 'hidden';
        this.container.style.backgroundColor = 'transparent';
        
        document.body.appendChild(this.container);
        console.log('✅ Container created and added to body');
        console.log('Container dimensions:', this.container.offsetWidth, 'x', this.container.offsetHeight);
    }

    createPoopies() {
        const numPoopies = 8; // Fixed number of falling poopies
        
        for (let i = 0; i < numPoopies; i++) {
            this.createFallingPoopy();
        }
    }

    createFallingPoopy() {
        console.log('Creating falling poopy...');
        
        // Array of local GIF files
        const localGifFiles = [
            'funny-shit.gif',
            'funny-shit1.gif',
            'funny-shit2.gif',
            'funny-shit3.gif',
            'funny-shit4.gif',
            'funny-shit5.gif',
            'funny-shit6.gif'
        ];
        
        // Select a random GIF
        const randomGifFile = localGifFiles[Math.floor(Math.random() * localGifFiles.length)];
        console.log('Selected local GIF file:', randomGifFile);
        
        // Create the main container div
        const gifElement = document.createElement('div');
        gifElement.style.position = 'absolute';
        gifElement.style.pointerEvents = 'none';
        gifElement.style.zIndex = '10000';
        gifElement.style.backgroundColor = 'transparent';
        gifElement.style.border = 'none';
        gifElement.style.overflow = 'hidden';
        
        // Style the element
        const size = 80 + Math.random() * 40; // Moderate size: 80-120px
        gifElement.style.left = Math.random() * (window.innerWidth - size) + 'px';
        gifElement.style.top = '-100px';
        gifElement.style.width = size + 'px';
        gifElement.style.height = size + 'px';
        
        // Create img element for the local GIF
        const img = document.createElement('img');
        img.src = `./${randomGifFile}`;
        img.alt = 'Falling Poop GIF';
        img.style.width = size + 'px';
        img.style.height = size + 'px';
        img.style.objectFit = 'contain';
        img.style.backgroundColor = 'transparent';
        img.style.border = 'none';
        img.style.position = 'absolute';
        img.style.top = '0';
        img.style.left = '0';
        
        img.onload = () => {
            console.log('✅ Local GIF loaded successfully:', randomGifFile);
        };
        
        img.onerror = () => {
            console.log('❌ Failed to load local GIF:', randomGifFile);
            // Fallback to emoji if GIF fails to load
            gifElement.innerHTML = '💩';
            gifElement.style.fontSize = '60px';
            gifElement.style.textAlign = 'center';
            gifElement.style.lineHeight = '1';
            gifElement.style.display = 'flex';
            gifElement.style.alignItems = 'center';
            gifElement.style.justifyContent = 'center';
        };
        
        // Add img to container
        gifElement.appendChild(img);
        
        // Add to container
        this.container.appendChild(gifElement);
        console.log('Added poopy element to container, position:', gifElement.style.left, gifElement.style.top);
        
        // Store poopy data
        const poopy = {
            element: gifElement,
            x: parseFloat(gifElement.style.left),
            y: parseFloat(gifElement.style.top),
            size: size,
            speedX: (Math.random() - 0.5) * 2, // Gentle horizontal drift
            speedY: 1 + Math.random() * 3, // Downward speed
            rotation: 0,
            rotationSpeed: 0, // No rotation/flipping
            floatOffset: Math.random() * Math.PI * 2,
            floatAmplitude: 10 + Math.random() * 20,
            gifFile: randomGifFile // Store which GIF file this is
        };
        
        this.poopies.push(poopy);
        console.log('Total poopies:', this.poopies.length);
    }

    updatePoopies() {
        // Track poopies that need to be removed
        const poopiesToRemove = [];
        
        if (this.poopies.length === 0) {
            console.log('⚠️ No poopies to update');
            return;
        }
        
        this.poopies.forEach((poopy, index) => {
            // All poopies are falling now
            poopy.x += poopy.speedX;
            poopy.y += poopy.speedY;
            
            // Add some gentle swaying while falling
            const time = Date.now() * 0.001;
            poopy.x += Math.sin(time * 0.5 + poopy.floatOffset) * 0.5;
            
            // Update rotation (disabled - no flipping)
            poopy.rotation += poopy.rotationSpeed;
            
            // Update element position
            poopy.element.style.left = poopy.x + 'px';
            poopy.element.style.top = poopy.y + 'px';
            // No transform applied - no rotation/flipping
            
            // Check if poopy has reached the bottom
            if (poopy.y > window.innerHeight + 100) {
                // Mark for removal
                poopiesToRemove.push(index);
            }
            
            // Keep horizontal bounds
            if (poopy.x < -50) {
                poopy.x = window.innerWidth + 50;
            } else if (poopy.x > window.innerWidth + 50) {
                poopy.x = -50;
            }
        });
        
        // Remove poopies that reached the bottom and create new ones
        poopiesToRemove.reverse().forEach(index => {
            const poopy = this.poopies[index];
            // Remove element from DOM
            if (poopy.element && poopy.element.parentNode) {
                poopy.element.parentNode.removeChild(poopy.element);
            }
            // Remove from array
            this.poopies.splice(index, 1);
            // Create a new falling poopy to replace it
            this.createFallingPoopy();
        });
    }


    animate() {
        this.updatePoopies();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    startAnimation() {
        this.animate();
    }

    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    addEventListeners() {
        // Add click to create new poopy
        this.container.addEventListener('click', (e) => {
            this.createNewPoopy(e.clientX, e.clientY);
        });

        // Add keyboard shortcut to toggle animation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'p' || e.key === 'P') {
                this.toggleAnimation();
            }
        });
    }

    createNewPoopy(x, y) {
        // Array of local GIF files
        const localGifFiles = [
            'funny-shit.gif',
            'funny-shit1.gif',
            'funny-shit2.gif',
            'funny-shit3.gif',
            'funny-shit4.gif',
            'funny-shit5.gif',
            'funny-shit6.gif'
        ];
        
        // Select a random GIF
        const randomGifFile = localGifFiles[Math.floor(Math.random() * localGifFiles.length)];
        console.log('Selected local GIF file for click:', randomGifFile);
        
        // Create the main container div
        const gifElement = document.createElement('div');
        gifElement.style.position = 'absolute';
        gifElement.style.pointerEvents = 'none';
        gifElement.style.zIndex = '10000';
        gifElement.style.backgroundColor = 'transparent';
        gifElement.style.border = 'none';
        gifElement.style.overflow = 'hidden';
        
        // Style the element
        const size = 80 + Math.random() * 40; // Moderate size: 80-120px
        gifElement.style.left = (x - size/2) + 'px';
        gifElement.style.top = (y - 50) + 'px';
        gifElement.style.width = size + 'px';
        gifElement.style.height = size + 'px';
        
        // Create img element for the local GIF
        const img = document.createElement('img');
        img.src = `./${randomGifFile}`;
        img.alt = 'Falling Poop GIF';
        img.style.width = size + 'px';
        img.style.height = size + 'px';
        img.style.objectFit = 'contain';
        img.style.backgroundColor = 'transparent';
        img.style.border = 'none';
        img.style.position = 'absolute';
        img.style.top = '0';
        img.style.left = '0';
        
        img.onload = () => {
            console.log('✅ Local GIF loaded successfully for click:', randomGifFile);
        };
        
        img.onerror = () => {
            console.log('❌ Failed to load local GIF for click:', randomGifFile);
            // Fallback to emoji if GIF fails to load
            gifElement.innerHTML = '💩';
            gifElement.style.fontSize = '60px';
            gifElement.style.textAlign = 'center';
            gifElement.style.lineHeight = '1';
            gifElement.style.display = 'flex';
            gifElement.style.alignItems = 'center';
            gifElement.style.justifyContent = 'center';
        };
        
        // Add img to container
        gifElement.appendChild(img);
        
        // Add to container
        this.container.appendChild(gifElement);
        
        // Store poopy data
        const poopy = {
            element: gifElement,
            x: x - size/2,
            y: y - 50,
            size: size,
            speedX: (Math.random() - 0.5) * 2, // Gentle horizontal drift
            speedY: 1 + Math.random() * 3, // Downward speed
            rotation: 0,
            rotationSpeed: 0, // No rotation/flipping
            floatOffset: Math.random() * Math.PI * 2,
            floatAmplitude: 10 + Math.random() * 20,
            gifFile: randomGifFile // Store which GIF file this is
        };
        
        this.poopies.push(poopy);
    }

    toggleAnimation() {
        if (this.animationId) {
            this.stopAnimation();
        } else {
            this.startAnimation();
        }
    }

    destroy() {
        this.stopAnimation();
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
    }
}

// Initialize the flying poopy animation when the page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM loaded, initializing FlyingPoopy...');
    // Wait a bit for the page to fully load
    setTimeout(() => {
        console.log('⏰ Starting FlyingPoopy after timeout...');
        window.flyingPoopy = new FlyingPoopy();
        
        // Add a fun message to the console
        console.log('💩✨ Flying Poopy Animation Loaded! ✨💩');
        console.log('Click anywhere to create new flying poopies!');
        console.log('Press "P" to pause/resume the animation');
    }, 1000);
});

// Export for potential use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FlyingPoopy;
}
