const fs = require('fs');
const https = require('https');
const path = require('path');

// URLs de imágenes de ropa de dama desde Unsplash (URLs directas de descargas)
const imageUrls = [
    'https://images.unsplash.com/photo-1595777707802-c924191f1fd7?w=400&h=400&fit=crop',  // Vestido rojo
    'https://images.unsplash.com/photo-1608764486633-dcc88eb85d52?w=400&h=400&fit=crop',  // Blusa elegante
    'https://images.unsplash.com/photo-1541099810657-40a3ad61ebc9?w=400&h=400&fit=crop',  // Pantalones
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop',  // Bolso
    'https://images.unsplash.com/photo-1595821317390-04510b1b63d7?w=400&h=400&fit=crop',  // Vestido casual
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',     // Ropa de mujer
    'https://images.unsplash.com/photo-1598031212625-f32c9c6b2de5?w=400&h=400&fit=crop',  // Blusa moderna
    'https://images.unsplash.com/photo-1506629082632-20d6362caf60?w=400&h=400&fit=crop',  // Pantalón elegante
    'https://images.unsplash.com/photo-1551613409-7057dd62df32?w=400&h=400&fit=crop',     // Falda
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=400&fit=crop'   // Tops
];

const imagesDir = path.join(__dirname, 'images');

// Crear carpeta si no existe
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
    console.log('✅ Carpeta images creada');
}

// Función para descargar una imagen
function downloadImage(url, filename) {
    return new Promise((resolve, reject) => {
        const filepath = path.join(imagesDir, filename);
        const file = fs.createWriteStream(filepath);

        https.get(url, (response) => {
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`✅ Descargada: ${filename}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => {}); // Eliminar archivo si hay error
            reject(err);
        });
    });
}

// Descargar todas las imágenes
async function downloadAllImages() {
    console.log('🚀 Iniciando descarga de 10 imágenes...\n');

    for (let i = 0; i < imageUrls.length; i++) {
        const filename = `ropa-${i + 1}.jpg`;
        try {
            await downloadImage(imageUrls[i], filename);
        } catch (error) {
            console.error(`❌ Error descargando ${filename}:`, error.message);
        }
    }

    console.log('\n✨ ¡Descarga completada!');
    console.log(`📁 ${imageUrls.length} imágenes guardadas en ./images/`);
}

// Ejecutar
downloadAllImages().catch(console.error);
