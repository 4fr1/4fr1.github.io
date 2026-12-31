# Jekyll Serif Theme

Serif is a modern business theme for Jekyll. It contains multiple content types for a typical brochure/marketing website. The theme is fully responsive, blazing fast and artfully illustrated.
 
![Jekyll Serif Theme screenshot](https://www.zerostatic.io/theme/jekyll-serif/jekyll-serif-screenshot.png)

### Theme features

- Jekyll 4.2+
- Netlify & Github Pages ready
- Services (Collection)
- Team (Collection)
- Features (Data)
- SCSS
- 100% Responsive design, animated hamburger and mobile slide in menu
- Bootstrap 4.6 - _Only the bootstrap grid and utilites are imported by default. If you want to use more of the Boostrap library you can uncomment the `@import` in `style.scss`_
- 100/100 Google Lighthouse speed score
- 100/100 Google Lighthouse seo score
- 100/100 Google Lighthouse accessibility score
- 100/100 Google Lighthouse best practices score
- Under 50KB without images or 80KB with images and illustrations ⚡
- Under 20KB without Google fonts ⚡⚡⚡
- Robust example content included
- Royalty free illustrations included

## Tes endpoint AI dari Termux

Jalankan satu perintah ini untuk mengirim prompt tanpa API key dan melihat status HTTP beserta responsnya:

```sh
curl -sS -i -w '\nHTTP %{http_code}\n' -X POST 'https://elcica.xyz/api/ai' -H 'Content-Type: application/json' --data '{"provider":"gemini","prompt":"Balas singkat: API aktif?"}'
```

Request sengaja tidak menyertakan `api_key`. Jika API key server-side kosong atau belum dikonfigurasi, respons HTTP non-2xx dan body error akan terlihat di output; jika sukses, endpoint dapat memakai kredensial server-side. Jangan tempel API key ke command agar tidak tersimpan di shell history.
 
 
