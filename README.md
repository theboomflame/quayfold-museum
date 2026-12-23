# Quayfold Museum of Making
A fictional museum portfolio concept by Theboomflame. Images are original concept visualisations, with a vector screening illustration. All sample events are fictional.

## Serve or deploy
Upload the flat bundle to the repository root and import it as an Other/static Vercel project. No dependencies, build command, secrets, accounts, or environment variables are required. The HTML uses relative links so it also works below a subdirectory. The source archive includes the Python templates and programme data; run `python3 build.py` from the source directory to regenerate the included HTML.

The event filter works with six local sample events; the private visit worksheet checks for overlaps. The planner sends nothing, processes no payment, and stores nothing after refresh. The download is not a ticket or reservation.

Development: serve this directory locally (for example, `python3 -m http.server 8000`). The landing-page gallery plays only while visible, stops on focus and manual selection, and respects reduced-motion preferences. Swipe, arrow buttons and Pause/Play work without a third-party widget. No services, admissions or rooms can be booked.
The Screening Room photo is an original generated image for a fictional museum; existing collection photography was retained. The new public guides are `pump-hall.html` and `learning.html`.