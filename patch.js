function transformVkResponse(apiData) {
    const { items, groups = []} = apiData.response;
    
    // Map id->author
    const authorsMap = new Map();
    groups.forEach(g => authorsMap.set(g.id, { name: g.name, photo: g.photo_200 || g.photo_100 || g.photo_50 }));

    return items.map(group => {
        // Take owner_id from the first story to find author
        const firstStory = group.stories[0];
        const author = authorsMap.get(firstStory.owner_id) || authorsMap.get(-firstStory.owner_id) || { name: 'Unknown', photo: '' };

        return {
            author: author,
            items: group.stories.map(item => {
                const isVideo = item.type === 'video';
                let mediaUrl = '';
                let thumbUrl = '';
                let firstFrameUrl = '';

                if (isVideo && item.video) {
                    // 1. Look for the best quality video
                    const f = item.video.files;
                    mediaUrl = f.mp4_1080 || f.mp4_720 || f.mp4_480 || f.mp4_360 || f.mp4_240 || '';
                    
                    // 2. Look for the best preview
                    const imgs = item.video.image || [];
                    thumbUrl = imgs.reduce((prev, curr) => (prev.width > curr.width ? prev : curr), { url: '' }).url;

                    // 3. Look for the best first frame
                    if (item.video.first_frame && item.video.first_frame.length > 0) {
                        firstFrameUrl = item.video.first_frame.reduce((prev, curr) => 
                            (prev.width > curr.width ? prev : curr)).url;
                    }
                } else if (item.photo) {
                    // For photo, look for the biggest in sizes
                    const sizes = item.photo.sizes || [];
                    const bestPhoto = sizes.reduce((prev, curr) => (prev.width > curr.width ? prev : curr), { url: '' });
                    mediaUrl = bestPhoto.url;
                    thumbUrl = bestPhoto.url;
                }

                return {
                    type: item.type,
                    photo_url: !isVideo ? mediaUrl : '',
                    video_url: isVideo ? mediaUrl : '',
                    first_frame: firstFrameUrl || thumbUrl,
                    preview_url: thumbUrl
                };
            })
        };
    });
}


(function() {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
        const response = await originalFetch(...args);
        const url = args[0]?.url || args[0];

        if (typeof url === 'string' && url.includes('stories.get')) {
            const clone = response.clone();
            clone.json().then(data => {
                console.log('[storysaver]:', 'Captured stories:', data);
                cur.stories_list = transformVkResponse(data);
            }).catch(err => console.error('Ошибка парсинга:', err));
        }

        return response;
    };

    console.log('[storysaver]:', 'patch has been installed');
})();