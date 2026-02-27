export async function uploadToCloudinary(fileUri: string) {
    const cloudName = "dotd4on4f";
    const uploadPreset = "barber";

    const formData = new FormData();

    formData.append('file', {
        uri: fileUri,
        type: 'image/jpeg',
        name: 'profile_photo.jpg',
    } as any);

    formData.append('upload_preset', uploadPreset);

    try {
        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: 'POST',
                body: formData,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        const data = await response.json();

        if (data.secure_url) {
            return data.secure_url;
        }

        throw new Error("Erro ao obter a URL da imagem");
    } catch (err) {
        console.error("Erro no upload Cloudinary:", err);
        throw err;
    }
}

export function getOptimizedUrl(url: string, width = 400, height = 400) {
    if (!url) return null;

    const transformations = `w_${width},h_${height},c_fill,g_face,r_max,bo_4px_solid_rgb:d97706,b_transparent,f_auto,q_auto`;

    return url.replace("/upload/", `/upload/${transformations}/`);
}