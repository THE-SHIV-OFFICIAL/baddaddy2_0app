# Hosting aur variables

## Railway par website host karna

1. Updated ZIP ko extract karke GitHub repository me upload karo.
2. Railway me **New Project → Deploy from GitHub** chuno.
3. Service settings me **Root Directory** `filmora` set karo. Build command `npm ci && npm run build` aur start command `npm run start` rakho.
4. Railway → **Variables** me neeche diye gaye zaroori values set karke redeploy karo.
5. Website live hone ke baad `NEXT_PUBLIC_SITE_URL` ko Railway ke public URL par update karo.
6. `moviebox-app/www/index.html` me `DEFAULT_SITE_URL` ko isi public website URL par set karke Android APK dobara build karo.

## Zaroori variables

| Variable | Kya set karna hai |
| --- | --- |
| `MOVIE_API_URL` | `https://anjalimovie.up.railway.app` — `/site` docs page hai, API base nahi |
| `MOVIE_API_KEY` | API provider ka active key; Railway Variables me set karo, code/ZIP/APK me nahi |
| `TMDB_API_KEY` | TMDB se movie details, posters aur catalogue lane ke liye |
| `NEXT_PUBLIC_SITE_URL` | Aapki live website ka URL |
| `AUTH_SECRET` | Lamba, random signing secret; Gmail OTP login ke liye |
| `GMAIL_USER` | OTP bhejne wala Gmail address |
| `GMAIL_APP_PASSWORD` | Google Account ka app password, agar email login chahiye |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Admin login password |
| `ADMIN_SECRET` | Admin session signing secret |

`NEXT_PUBLIC_SITE_NAME` optional branding variable hai. `INTERNAL_API_URL` sirf tab rakho jab aap alag internal admin/stats service chalate ho. Hosting ki **Variables** screen me blank `MOVIE_API_KEY` ya doosre secret values ko set karo; `.env` file ZIP me include nahi hai.

## MongoDB aur playback

Movie file search, quality/language variants, stream aur downloads ab Movie API se aate hain; MongoDB configuration ki zaroorat nahi. Duplicate quality/language entries ek hi source choice me group hote hain. Player language aur quality preference ko device par yaad rakhta hai. Downloads direct provider link par redirect hote hain, isliye badi files ko browser memory me poora buffer nahi kiya jata.

Browser har MKV/Dolby/AC3/EAC3 format ko play nahi kar sakta. Player ke neeche **Open watch page** ya **VLC / MX Player** link use karo. API docs ke hisaab se `watch_url` fallback available hai, lekin provider ka authenticated response deploy ke baad hi confirm hoga.

User profile/activity ab process memory me rehte hain, isliye hosting process restart hone par yeh data reset ho sakta hai. MongoDB user export is ZIP me nahi tha.

## Android APK

GitHub Actions ka workflow push par debug APK artifact banata hai. APK ka website address `DEFAULT_SITE_URL` se aata hai; ise API URL se alag rakho. Private Android signing keystore ko suraksha ke liye ZIP se hata diya gaya hai, isliye release-signed APK banane par apni keystore file/credentials configure karni hongi.
