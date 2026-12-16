# Reeact Inventories — static site

The single-page app has been split into 25 real pages. Same design, same words,
nothing rewritten. The content was taken straight out of the original file, so
both languages read exactly as before.

## What changed

* **Every page has its own address.** 12 pages in English at the root, 12 in
  Italian under `/it/`, plus a 404 page. You can send someone a link to the
  prices or to the page for agents.
* **Real links.** No `href="#"` anywhere. The whole site works with JavaScript
  switched off, which is also how a search engine reads it first.
* **A visible menu on every page**, homepage included: horizontal from 900px
  wide, hamburger below that.
* **EN/IT switch goes to the same page** in the other language, not back to
  the homepage. Each page declares its counterpart with `hreflang`.
* **Images, fonts and the two PDF guides are separate files.** They used to be
  written into the HTML, so every visit downloaded all of them before anything
  appeared. The homepage now needs 45 KB of HTML, CSS and JavaScript instead of
  3 MB, and images are cached after the first page.
* **Its own `<title>`, description and one `<h1>` per page**, plus
  `sitemap.xml`, `robots.txt` and caching rules in `_headers`.

## Deploying

Drag this whole folder onto Netlify (Sites → your site → Deploys → drag the
folder into the drop area). No build step, no command line.

When reeactinventories.com is connected in Netlify under Domain settings, the
site will work as it is: every internal link is relative, so nothing needs
editing. The `canonical` and `hreflang` tags already point at
reeactinventories.com, which is where the site is going.

## Forms

All four forms (enquiry, booking, review, guide request) post to the existing
Formspree endpoint `xbgyrgqy`, the same one the old site used. Each one sends a
`form` field so you can tell them apart in your inbox.

## The price estimator

The contact page still works out an indicative price before you send the
enquiry. Same tables and same rules as the old quote wizard: the bedroom price
for the service chosen, +£20 heavily furnished or serviced, +£10 a room beyond
those included, +£50 on a Sunday or bank holiday, and anything over five
bedrooms or outside those three services is quoted individually. The figure
travels with the enquiry in the `indicative price` field, exactly as before.

It is one block of plain JavaScript. With JavaScript off the estimator does not
appear at all and the enquiry form still submits, so nothing is ever broken on
screen.

## The booking calendar

The month grid is back on the booking page, exactly as it was: weeks starting
on Monday, past dates greyed out, Sundays and bank holidays in gold so the £50
surcharge is visible before anyone picks a date.

It is a progressive enhancement. With JavaScript off, the native date field is
shown instead and the form submits the same `date` value either way.

The bank holiday list in `app.js` runs to the end of 2027. Add the following
years to it when the time comes, or those dates will stop being marked.

## What changed shape

The quote wizard asked its questions one screen at a time; they are now four
dropdowns on one screen, with the price updating as you go.
