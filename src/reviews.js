import { importedReviews } from './review-data.js';

export const reviewsMarkup = `<section class="customer-reviews" id="reviews" aria-labelledby="review-heading">
  <div class="review-top"><div><p class="kicker">Customer experiences</p><h3 id="review-heading">Care you can talk about.</h3></div><p class="review-rating" aria-live="polite">Website ratings will appear after the first submission.</p></div>
  <p class="review-origin">Customer feedback shared from the Waleed 24/7 Car Recovery &amp; Towing Dubai listing by the site owner. The rating shown here reflects reviews submitted on this website.</p>
  <div class="review-list" tabindex="0" aria-label="Customer reviews"></div>
  <details class="write-review"><summary>Write a review <span aria-hidden="true">+</span></summary>
    <form id="review-form">
      <label><span>Your display name</span><input name="displayName" minlength="2" maxlength="80" required autocomplete="nickname"></label>
      <fieldset class="review-stars"><legend>Your rating</legend><div>${[1, 2, 3, 4, 5].map((rating) => `<label><input type="radio" name="rating" value="${rating}" required aria-label="${rating} ${rating === 1 ? 'star' : 'stars'}"><span aria-hidden="true">★</span></label>`).join('')}</div></fieldset>
      <label class="full"><span>Your experience</span><textarea name="text" rows="3" minlength="10" maxlength="1000" required placeholder="Tell us about your recovery or towing experience."></textarea></label>
      <label class="review-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="review-consent full"><input type="checkbox" name="consent" required><span>I used this service and agree to publish my display name, rating and review on this website.</span></label>
      <p class="review-message full" role="status" aria-live="polite"></p>
      <button type="submit" class="btn btn-call full">Submit review</button>
    </form>
  </details>
</section>`;

export function initReviews() {
  const list = document.querySelector('.review-list');
  const form = document.querySelector('#review-form');
  const message = form.querySelector('.review-message');
  const ratingLabel = document.querySelector('.review-rating');
  let websiteReviews = [];
  function render() {
    const fragment = document.createDocumentFragment();
    [...websiteReviews, ...importedReviews].forEach((review) => {
      const card = document.createElement('article'); card.className = 'review-card';
      const name = document.createElement('h4'); name.textContent = review.name;
      const source = document.createElement('small');
      source.textContent = review.source === 'supplied' ? 'Imported customer feedback' : 'Website submission';
      card.append(name, source);
      if (Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5) {
        const stars = document.createElement('span'); stars.className = 'submitted-stars';
        stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        stars.setAttribute('aria-label', `${review.rating} out of 5 stars`); card.append(stars);
      }
      const text = document.createElement('p'); text.textContent = review.text; card.append(text);
      fragment.append(card);
    });
    list.replaceChildren(fragment);
    const rated = websiteReviews.filter((review) => Number.isInteger(review.rating));
    ratingLabel.textContent = rated.length ? `${(rated.reduce((sum, review) => sum + review.rating, 0) / rated.length).toFixed(1)} / 5 · ${rated.length} website ${rated.length === 1 ? 'rating' : 'ratings'}` : 'No website ratings yet';
  }
  async function request(options = {}, cursor = '') {
    const response = await fetch(`/api/reviews${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`, { ...options, signal: AbortSignal.timeout(20000) });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) throw new Error(data?.error || 'Reviews are temporarily unavailable. Please try again.');
    return data;
  }
  render();
  let loaded = false;
  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting || loaded) return;
    loaded = true; observer.disconnect();
    message.textContent = 'Loading website reviews…';
    try {
      let cursor = '';
      const seen = new Set();
      do {
        const data = await request({}, cursor);
        if (!Array.isArray(data.reviews)) throw new Error('Couldn’t load website reviews. Please refresh and try again.');
        websiteReviews = [...new Map([...websiteReviews, ...data.reviews].map((review) => [review.id, review])).values()];
        render();
        cursor = data.hasMore ? data.cursor : '';
        if (cursor && (typeof cursor !== 'string' || seen.has(cursor))) throw new Error('Some reviews couldn’t load. Please refresh to try again.');
        seen.add(cursor);
      } while (cursor);
      message.textContent = '';
    } catch (error) { message.textContent = error.name === 'TimeoutError' ? 'Loading timed out. You can still submit your review below.' : error.message; }
  }, { rootMargin: '400px' });
  observer.observe(list);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const button = form.querySelector('[type="submit"]');
    button.disabled = true; button.textContent = 'Submitting…'; message.textContent = '';
    try {
      const data = await request({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: values.get('displayName'), text: values.get('text'), rating: Number(values.get('rating')), consent: values.get('consent') === 'on', website: values.get('website') }) });
      if (!data.review?.id) throw new Error('The review wasn’t confirmed. Please try again.');
      websiteReviews = [data.review, ...websiteReviews.filter((review) => review.id !== data.review.id)];
      render(); form.reset(); message.textContent = 'Thank you. Your review is published with the other customer reviews.';
    } catch (error) {
      message.textContent = ['TimeoutError', 'AbortError'].includes(error.name) ? 'The request timed out. Refresh the list before trying again, in case your review was saved.' : error.message;
    } finally { button.disabled = false; button.textContent = 'Submit review'; }
  });
}
