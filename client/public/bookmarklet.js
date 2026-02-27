// Fitbit Code Extractor Bookmarklet
// To use: Copy this code, create a bookmark, and edit the bookmark URL to start with "javascript:"

(function() {
    // Get code from current URL
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    
    if (!code) {
        alert('No Fitbit authorization code found in this URL.\n\nPlease navigate to the Fitbit redirect page first.');
        return;
    }
    
    // HealthTrack app URL
    const appUrl = 'http://localhost:3000/track';
    
    // Copy code to clipboard
    if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(() => {
            const proceed = confirm(
                'Fitbit authorization code copied to clipboard!\n\n' +
                'Code: ' + code.substring(0, 20) + '...\n\n' +
                'Click OK to open HealthTrack app and paste the code.\n' +
                'Click Cancel to just copy the code.'
            );
            
            if (proceed) {
                window.open(appUrl + '?code=' + encodeURIComponent(code), '_blank');
            }
        }).catch(() => {
            // Fallback if clipboard fails
            const proceed = confirm(
                'Fitbit authorization code found!\n\n' +
                'Code: ' + code + '\n\n' +
                'Click OK to open HealthTrack app.\n' +
                'Then use the "Enter Code" button and paste this code.'
            );
            
            if (proceed) {
                window.open(appUrl + '?code=' + encodeURIComponent(code), '_blank');
            }
        });
    } else {
        // Fallback for browsers without clipboard API
        const proceed = confirm(
            'Fitbit authorization code found!\n\n' +
            'Code: ' + code + '\n\n' +
            'Click OK to open HealthTrack app.\n' +
            'Then use the "Enter Code" button and paste this code.'
        );
        
        if (proceed) {
            window.open(appUrl + '?code=' + encodeURIComponent(code), '_blank');
        }
    }
})();
