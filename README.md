# portfolio

My site: https://srioo10.github.io/portfolio/

Four thieves try to rob a computer, and each one gets caught by something I made. After that come my projects, how I work, my skills and how to reach me.

![Four small cartoon thieves flying at a round computer that is the second O in SOORAJ](public/share.jpg)

It's plain HTML, CSS and JavaScript with [three.js](https://threejs.org). The film is drawn live by your graphics card. If a computer can't do that, it plays the same film as a video, with the same controls.

```
npm install
npm run dev
```

| File | What's in it |
|---|---|
| `index.html` | every word on the site, and the drawings |
| `src/start.js` | the menu, the screens, scrolling and the video for slow computers |
| `src/main.js` | the film: what happens when, and where the camera is |
| `src/world.js`, `shell.js`, `glsl.js` | the computer and the thieves |
| `src/looks.js` | the small matte you can try under How I work |

The page loads its own files and nothing else. No trackers, no cookies.
