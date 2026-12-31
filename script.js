/* Wedding invitation designed by Naveen Kumar (instagram.com/naveen_k_24). */

(() => {
  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const isAnimated = () => root.classList.contains("animated");
  const allFinished = (animations) => Promise.all(animations.map(({ finished }) => finished));
  const theme = THEMES[root.dataset.theme];
  const initials = (names) => names.map((name) => name[0]).join(" & ");

  const setText = (element, text) => {
    element.textContent = text || "";
    element.hidden = !text;
  };

  const parseDate = (text) => {
    const [year, month, day] = String(text).split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || date.getMonth() !== month - 1) {
      throw new Error(`"${text}" is not a valid date. Write it as year-month-day, for example 2027-06-12.`);
    }
    return date;
  };

  const formatDate = (text, options) => new Intl.DateTimeFormat("en-GB", options).format(parseDate(text));

  const loadPhoto = (frame, file, alt) => {
    const image = frame.querySelector(".photo__image");
    frame.querySelector(".photo__file").textContent = file;
    image.addEventListener("load", () => {
      frame.style.setProperty("--ratio", image.naturalWidth / image.naturalHeight);
      frame.classList.add("is-loaded");
    });
    image.addEventListener("error", () => frame.classList.add("is-missing"));
    image.alt = alt;
    image.src = file;
  };

  // Fills in this design's artwork, including inside templates, and scatters its petals or stars.
  const applyTheme = () => {
    const folder = `assets/${root.dataset.theme}`;
    [document, ...[...document.querySelectorAll("template")].map(({ content }) => content)].forEach((part) => {
      part.querySelectorAll("[data-art]").forEach((image) => {
        image.src = `${folder}/${image.dataset.art}.svg`;
      });
    });
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--page").trim();

    const between = (low, high) => low + Math.random() * (high - low);
    const layer = document.createElement("div");
    layer.className = "particles";
    for (let i = 0; i < theme.particles; i++) {
      const particle = new Image();
      particle.className = "particle";
      particle.alt = "";
      particle.src = `${folder}/particle.svg`;
      const values = {
        x: ((i + Math.random()) * 100) / theme.particles,
        y: between(2, 96),
        size: between(0.6, 1.15),
        time: between(11, 19),
        delay: between(0, 19),
        drift: between(-14, 14),
        spin: between(-540, 540),
      };
      Object.entries(values).forEach(([name, value]) => particle.style.setProperty(`--${name}`, value.toFixed(2)));
      layer.append(particle);
    }
    document.body.append(layer);
  };

  const renderHero = ({ names, date }) => {
    document.title = `${names.join(" & ")} | ${formatDate(date, { dateStyle: "long" })}`;
    root.style.setProperty("--longest-name", Math.max(...names.map((name) => name.length)));
    byId("wedding-date").dateTime = date;
    byId("wedding-weekday").textContent = formatDate(date, { weekday: "long" });
    byId("wedding-day").textContent = formatDate(date, { day: "numeric" });
    byId("wedding-month").textContent = formatDate(date, { month: "long", year: "numeric" });
    byId("closing-names").textContent = names.join(" & ");
  };

  const renderCountdown = ({ date, countdown: {
    show = true,
    text = "{days} days to go",
    oneDay = "Just one day to go",
    today = "Today is the day",
  } = {} }) => {
    const update = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const days = Math.round((parseDate(date) - midnight) / 86400000);
      setText(byId("countdown"), show && (days > 1 ? text.replace("{days}", days) : [today, oneDay][days]));
    };
    update();
    // Phones keep tabs open for days, so the number is refreshed whenever a guest comes back.
    document.addEventListener("visibilitychange", update);
  };

  const renderStory = ({ names, story: { photo, paragraphs = [] } = {} }) => {
    const frame = byId("couple-frame");
    const written = paragraphs.filter(Boolean);

    byId("story").hidden = !photo && !written.length;
    byId("story-paragraphs").append(...written.map((text) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      paragraph.dataset.enter = "rise";
      return paragraph;
    }));

    frame.hidden = !photo;
    if (photo) {
      frame.querySelector(".monogram").textContent = initials(names);
      loadPhoto(frame, photo, names.join(" and "));
    }
  };

  const renderEvents = ({ events = [] }) => {
    byId("details").hidden = byId("details-link").hidden = !events.length;
    byId("events").append(...events.map((event) => {
      const card = byId("event-template").content.cloneNode(true);
      const text = { ...event, date: event.date && formatDate(event.date, { dateStyle: "full" }) };
      card.querySelectorAll("[data-field]").forEach((element) => setText(element, text[element.dataset.field]));

      const map = card.querySelector("a");
      const place = [event.venue, event.address].filter(Boolean).join(", ");
      map.href = event.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
      map.hidden = !event.mapLink && !place;
      map.setAttribute("aria-label", `View map for ${event.title}`);
      return card;
    }));
  };

  const drawQrCode = (text) => {
    const code = qrcode(0, "M");
    code.addData(text);
    code.make();

    const size = code.getModuleCount();
    const margin = 4;
    let squares = "";
    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        squares += code.isDark(row, column) ? `M${column} ${row}h1v1h-1z` : "";
      }
    }
    return `<svg viewBox="${-margin} ${-margin} ${size + margin * 2} ${size + margin * 2}" aria-hidden="true"><path d="${squares}"/></svg>`;
  };

  const renderVenue = ({ venue: { name, mapLink } = {} }) => {
    byId("venue").hidden = !mapLink;
    if (mapLink) {
      byId("venue-link").href = mapLink;
      byId("venue-link").setAttribute("aria-label", `Scan or tap for directions to ${name || "the venue"}`);
      byId("venue-qr").innerHTML = drawQrCode(mapLink);
    }
  };

  const renderGallery = ({ names, gallery: { photos = [] } = {} }) => {
    const files = photos.filter(Boolean);
    byId("gallery").hidden = !files.length;
    byId("gallery-photos").append(...files.map((file) => {
      const frame = byId("photo-template").content.firstElementChild.cloneNode(true);
      loadPhoto(frame, file, names.join(" and "));
      return frame;
    }));
  };

  // The photos fan out when the slide opens, then change by themselves until the guest takes over.
  const setUpGallery = () => {
    const slide = byId("gallery");
    const stage = byId("gallery-photos");
    const count = byId("gallery-count");
    const photos = [...stage.children];
    let front = 0;
    let fanOut;
    let slideshow;
    let guestInControl = false;

    if (!photos.length) {
      return;
    }

    const show = (index) => {
      front = (index + photos.length) % photos.length;
      count.textContent = `${front + 1} / ${photos.length}`;
      photos.forEach((photo, position) => {
        let offset = (position - front + photos.length) % photos.length;
        if (offset > photos.length / 2) {
          offset -= photos.length;
        }
        photo.style.setProperty("--offset", offset);
        photo.style.setProperty("--distance", Math.abs(offset));
        photo.setAttribute("aria-hidden", offset !== 0);
      });
    };

    const choose = (index) => {
      guestInControl = true;
      clearInterval(slideshow);
      count.setAttribute("aria-live", "polite");
      show(index);
    };

    byId("gallery-controls").hidden = photos.length === 1;
    byId("photo-previous").addEventListener("click", () => choose(front - 1));
    byId("photo-next").addEventListener("click", () => choose(front + 1));
    photos.forEach((photo, position) => photo.addEventListener("click", () => choose(position)));

    slide.addEventListener("slideenter", () => {
      fanOut = setTimeout(() => stage.classList.remove("is-stacked"), 1100);
      if (isAnimated() && !guestInControl && photos.length > 1) {
        slideshow = setInterval(() => show(front + 1), 4000);
      }
    });
    slide.addEventListener("slideleave", () => {
      clearTimeout(fanOut);
      clearInterval(slideshow);
      stage.classList.add("is-stacked");
    });

    stage.classList.add("is-stacked");
    show(0);
  };

  const setUpSlides = () => {
    const slides = [...document.querySelectorAll(".slide")].filter((slide) => !slide.hidden);
    const edges = [...document.querySelectorAll(".edge")];
    const pager = byId("pager");
    const previous = byId("slide-previous");
    const next = byId("slide-next");
    let current = -1;
    let moving = false;

    // Going forward, the new slide opens on top. Going back, the current one closes again.
    const playChange = (from, to, forward) => {
      if (!isAnimated()) {
        to.classList.add("is-top");
        return [to.animate({ opacity: [0, 1] }, { duration: 400, fill: "both" })];
      }
      const [top, under] = forward ? [to, from] : [from, to];
      top.classList.add("is-top");
      return theme.change({ top, under, edges }, { direction: forward ? "normal" : "reverse" });
    };

    const goTo = async (index, start = index > current ? 300 : 0) => {
      if (moving || index === current || !slides[index]) {
        return;
      }
      const from = slides[current];
      const to = slides[index];
      const forward = index > current;
      moving = true;
      current = index;
      dots.forEach((dot, position) => dot.setAttribute("aria-current", position === index));
      previous.disabled = index === 0;
      next.disabled = index === slides.length - 1;

      to.style.setProperty("--start", `${start}ms`);
      to.querySelector(".slide__body").scrollTop = 0;
      to.classList.add("is-active");
      to.dispatchEvent(new Event("slideenter"));

      if (from) {
        from.dispatchEvent(new Event("slideleave"));
        const animations = playChange(from, to, forward);
        await allFinished(animations);
        from.classList.remove("is-active", "is-top");
        to.classList.remove("is-top");
        animations.forEach((animation) => animation.cancel());
      }
      if (!pager.contains(document.activeElement)) {
        to.focus({ preventScroll: true });
      }
      moving = false;
    };

    const dots = slides.map((slide, index) => {
      const title = slide.querySelector("h1, h2").textContent.replace(/\s+/g, " ").trim() || `Slide ${index + 1}`;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "pager__dot";
      dot.setAttribute("aria-label", title);
      dot.addEventListener("click", () => goTo(index));
      slide.setAttribute("aria-label", title);
      slide.querySelectorAll("[data-enter]").forEach((element, order) => element.style.setProperty("--order", order));
      return dot;
    });

    const isReady = () => current >= 0 && !moving && !byId("cover") && !byId("rsvp-dialog").open;
    const scroller = () => slides[current].querySelector(".slide__body");
    const isAtEnd = (direction) => {
      const { scrollTop, clientHeight, scrollHeight } = scroller();
      const remaining = direction > 0 ? scrollHeight - clientHeight - scrollTop : scrollTop;
      return remaining <= 24;
    };

    // A slide taller than the screen scrolls to its end before the next one opens.
    const step = (direction) => {
      if (isAtEnd(direction)) {
        goTo(current + direction);
      } else {
        scroller().scrollBy({ top: direction * scroller().clientHeight * 0.8, behavior: isAnimated() ? "smooth" : "auto" });
      }
    };

    const stepSideways = (direction) => {
      if (slides[current].id === "gallery") {
        byId(direction > 0 ? "photo-next" : "photo-previous").click();
      } else {
        goTo(current + direction);
      }
    };

    byId("slide-dots").append(...dots);
    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    document.querySelectorAll("[data-goto]").forEach((button) => {
      button.addEventListener("click", () => goTo(slides.indexOf(byId(button.dataset.goto))));
    });

    // Trackpads keep sending events after a flick, so only a scroll that follows a pause counts.
    let lastWheel = 0;
    document.addEventListener("wheel", (event) => {
      const isNewScroll = event.timeStamp - lastWheel > 180;
      const direction = Math.sign(event.deltaY);
      lastWheel = event.timeStamp;
      if (isNewScroll && direction && !event.ctrlKey && isReady() && isAtEnd(direction)) {
        goTo(current + direction);
      }
    }, { passive: true });

    let touch = null;
    document.addEventListener("touchstart", ({ touches }) => {
      const isSwipe = isReady() && touches.length === 1 && visualViewport.scale < 1.1;
      touch = isSwipe && { x: touches[0].clientX, y: touches[0].clientY, atTop: isAtEnd(-1), atBottom: isAtEnd(1) };
    }, { passive: true });
    document.addEventListener("touchend", ({ changedTouches }) => {
      if (!touch || !isReady()) {
        return;
      }
      const x = touch.x - changedTouches[0].clientX;
      const y = touch.y - changedTouches[0].clientY;
      if (Math.max(Math.abs(x), Math.abs(y)) < 45) {
        return;
      }
      if (Math.abs(x) > Math.abs(y)) {
        stepSideways(Math.sign(x));
      } else if (y > 0 ? touch.atBottom : touch.atTop) {
        goTo(current + Math.sign(y));
      }
    }, { passive: true });

    document.addEventListener("keydown", (event) => {
      const isSpace = event.key === " ";
      if (!isReady() || event.ctrlKey || event.altKey || event.metaKey || (isSpace && event.target.closest("a, button"))) {
        return;
      }
      const actions = {
        ArrowDown: () => step(1),
        PageDown: () => step(1),
        ArrowUp: () => step(-1),
        PageUp: () => step(-1),
        " ": () => step(event.shiftKey ? -1 : 1),
        ArrowRight: () => stepSideways(1),
        ArrowLeft: () => stepSideways(-1),
        Home: () => goTo(0),
        End: () => goTo(slides.length - 1),
      };
      if (actions[event.key]) {
        event.preventDefault();
        actions[event.key]();
      }
    });

    return (start) => {
      pager.hidden = false;
      goTo(0, start);
    };
  };

  const setUpCover = ({ names, cover: { show = true, heading = "You're Invited", hint = "Tap to open" } = {} }, startSlides) => {
    const cover = byId("cover");
    if (!show) {
      cover.remove();
      startSlides();
      return;
    }

    const doors = [...cover.querySelectorAll(".door")];
    const openWithAnimation = byId("cover-animate");
    let isOpening = false;

    doors.forEach((door) => {
      door.append(byId("door-template").content.cloneNode(true));
      door.querySelector(".monogram").textContent = initials(names);
      setText(door.querySelector(".plate__heading"), heading);
      setText(door.querySelector(".plate__hint"), hint);
    });
    byId("cover-open").setAttribute("aria-label", `Open the wedding invitation of ${names.join(" and ")}`);
    openWithAnimation.hidden = isAnimated();
    cover.hidden = false;

    const playOpening = () => {
      if (!isAnimated()) {
        return [cover.animate({ opacity: [1, 0] }, { duration: 600, fill: "both" })];
      }
      return theme.open({ cover, doors, light: byId("cover-light"), deck: byId("deck") });
    };

    const open = async () => {
      if (isOpening) {
        return;
      }
      isOpening = true;
      cover.classList.add("is-opening");
      startSlides(theme.start);
      const animations = playOpening();
      await allFinished(animations);
      cover.remove();
      animations.forEach((animation) => animation.cancel());
    };

    openWithAnimation.addEventListener("click", () => root.classList.add("animated"));
    cover.addEventListener("click", open);
    cover.addEventListener("wheel", open, { passive: true });
    cover.addEventListener("touchmove", open, { passive: true });
    document.addEventListener("keydown", ({ key, target }) => {
      if (["Enter", " ", "ArrowDown", "PageDown"].includes(key) && !target.closest("button")) {
        open();
      }
    });
  };

  const renderCredit = ({ credit: { text, link } = {} }) => {
    setText(byId("credit"), text);
    if (link) {
      byId("credit").href = link;
    }
  };

  const setUpRsvp = ({ names, rsvp = {} }) => {
    const dialog = byId("rsvp-dialog");
    const form = byId("rsvp-form");
    const nextStep = byId("rsvp-next");
    const guestsField = byId("guests-field");
    const sendLink = byId("rsvp-send");
    const method = String(rsvp.method).toLowerCase();
    const contact = rsvp[method];
    const appName = method === "whatsapp" ? "WhatsApp" : "email";

    if (!["email", "whatsapp", "link"].includes(method)) {
      throw new Error(`rsvp.method is "${rsvp.method}". Use "email", "whatsapp" or "link".`);
    }
    if (!contact) {
      throw new Error(`rsvp.method is "${method}", but rsvp.${method} is empty.`);
    }

    setText(byId("reply-by"), rsvp.replyBy && `Kindly reply by ${formatDate(rsvp.replyBy, { dateStyle: "long" })}`);

    const updateGuests = () => {
      const declined = form.elements.attending.value === "no";
      guestsField.hidden = declined;
      form.elements.guests.disabled = declined;
    };

    const buildLink = (reply) => {
      const attending = reply.get("attending") === "yes";
      const lines = [
        `RSVP for the wedding of ${names.join(" & ")}`,
        `Name: ${reply.get("name").trim()}`,
        `Attending: ${attending ? "Yes" : "No"}`,
        attending && `Guests: ${reply.get("guests")}`,
        reply.get("message").trim() && `Message: ${reply.get("message").trim()}`,
      ].filter(Boolean).join("\n");

      if (method === "whatsapp") {
        return `https://wa.me/${contact.replace(/\D/g, "")}?text=${encodeURIComponent(lines)}`;
      }
      const subject = `Wedding RSVP: ${reply.get("name").trim()}`;
      return `mailto:${contact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.replace(/\n/g, "\r\n"))}`;
    };

    form.elements.guests.max = rsvp.maxGuests;
    byId("rsvp-submit").textContent = `Continue to ${appName}`;
    byId("rsvp-contact").textContent = contact;
    byId("rsvp-next-text").textContent = `Your reply is ready in ${method === "whatsapp" ? "WhatsApp" : "your email app"}. Press send there so it reaches us.`;
    if (method === "whatsapp") {
      sendLink.target = "_blank";
      sendLink.rel = "noopener";
    }

    document.querySelectorAll("[data-rsvp]").forEach((button) => button.addEventListener("click", () => {
      if (method === "link") {
        window.open(contact, "_blank", "noopener");
      } else {
        dialog.showModal();
      }
    }));

    form.addEventListener("change", updateGuests);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      sendLink.href = buildLink(new FormData(form));
      form.hidden = true;
      nextStep.hidden = false;
      byId("rsvp-next-title").focus();
      sendLink.click();
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("[data-close]")) {
        dialog.close();
      }
    });

    // An unfinished reply is kept if the guest closes the form by accident.
    dialog.addEventListener("close", () => {
      if (form.hidden) {
        form.reset();
        updateGuests();
        form.hidden = false;
        nextStep.hidden = true;
      }
    });
  };

  const showProblem = (message) => {
    const notice = document.createElement("p");
    notice.className = "config-error";
    notice.textContent = `Please check config.js. ${message}`;
    document.body.replaceChildren(notice);
  };

  if (typeof INVITATION === "undefined") {
    showProblem("It could not be read, usually because of a missing comma, quote or bracket.");
    return;
  }

  try {
    if (!theme) {
      throw new Error(`theme is "${INVITATION.theme}". Use ${Object.keys(THEMES).map((name) => `"${name}"`).join(", ")}.`);
    }
    applyTheme();
    root.classList.toggle("animated", !matchMedia("(prefers-reduced-motion: reduce)").matches);
    document.querySelectorAll("[data-text]").forEach((element) => {
      setText(element, element.dataset.text.split(".").reduce((value, key) => value?.[key], INVITATION));
    });
    renderHero(INVITATION);
    renderCountdown(INVITATION);
    renderStory(INVITATION);
    renderEvents(INVITATION);
    renderVenue(INVITATION);
    renderGallery(INVITATION);
    renderCredit(INVITATION);
    setUpRsvp(INVITATION);
    setUpGallery();
    setUpCover(INVITATION, setUpSlides());
  } catch (error) {
    showProblem(error.message);
  }
})();
