import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

<<<<<<< HEAD
=======
// Read the XSRF-TOKEN cookie Laravel sets and send it as a header on every request.
// This is what Laravel's CSRF middleware validates for XHR/API calls.
function getCookie(name) {
    const match = document.cookie.match(new RegExp('(^|;\\s*)' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[2]) : null;
}

window.axios.interceptors.request.use((config) => {
    const token = getCookie('XSRF-TOKEN');
    if (token) {
        config.headers['X-XSRF-TOKEN'] = token;
    }
    return config;
});

>>>>>>> learngen-1/feat/updated-session
window.addEventListener('pageshow', (event) => {
	if (event.persisted) {
		window.location.reload();
	}
});
