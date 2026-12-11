import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, HandHeart, MapPin, Search, Truck } from 'lucide-react';
import { StoreHeader } from '../../components/store/StoreHeader';
import { StoreFooter } from '../../components/store/StoreFooter';
import { ProductCard } from '../../components/store/ProductCard';
import { storefrontService } from '../../services/storefrontService';
import './Storefront.css';

const storyPoints = [
  {
    icon: HandHeart,
    title: 'Woven by hand',
    text: 'Cotton is spun and woven on traditional looms in and around Bahir Dar.',
  },
  {
    icon: MapPin,
    title: 'Local to Bahir Dar',
    text: 'Every weaver on this marketplace is based in Bahir Dar or the nearby countryside.',
  },
  {
    icon: Truck,
    title: 'Delivery across Ethiopia',
    text: 'Choose Telebirr, CBE Birr or cash on delivery at checkout.',
  },
];

export const BuyerHome = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('category') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchDraft, setSearchDraft] = useState(search);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    let active = true;

    const loadMeta = async () => {
      try {
        const [categoryData, shopData] = await Promise.all([
          storefrontService.getCategories(),
          storefrontService.getShops(),
        ]);
        if (!active) return;
        setCategories(categoryData || []);
        setShops(shopData.data || []);
      } catch {
        if (active) setError('We could not load the marketplace filters. Please refresh.');
      }
    };

    loadMeta();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await storefrontService.getProducts({
          search: search || undefined,
          category_id: categoryId || undefined,
          page,
        });
        if (!active) return;
        setProducts(data.data || []);
        setPagination({
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          total: data.total || 0,
        });
      } catch {
        if (active) {
          setProducts([]);
          setError('The catalogue could not be loaded. Check that the API server is running.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [search, categoryId, page]);

  const activeCategory = useMemo(
    () => categories.find((category) => String(category.id) === String(categoryId)),
    [categories, categoryId]
  );

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    updateParams({ search: searchDraft.trim() || '' });
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="store-shell">
      <StoreHeader />

      <main>
        <section className="store-hero">
          <div className="store-hero-copy">
            <span className="store-eyebrow">Bahir Dar · Amhara · Ethiopia</span>
            <h1>Cloth with a place, a hand and a story.</h1>
            <p>
              Kemis, netela, kuta and gabi from weavers working beside Lake Tana. Buy directly from
              Bahir Dar workshops and carry a piece of the city home.
            </p>
            <div className="store-hero-actions">
              <a href="#catalog" className="store-button primary">
                Explore the collection <ArrowRight size={16} />
              </a>
              <Link to="/#story" className="store-button ghost">Meet the weavers</Link>
            </div>
            <ul className="store-hero-trust">
              <li><BadgeCheck size={16} /> Verified Bahir Dar sellers</li>
              <li><Truck size={16} /> Nationwide delivery</li>
            </ul>
          </div>

          <div className="store-hero-media">
            <img src="/images/hero.jpg" alt="Handwoven Ethiopian kemis with embroidered tilet" />
            <div className="store-hero-card">
              <span>Handwoven cotton</span>
              <strong>Made in Bahir Dar</strong>
            </div>
          </div>
        </section>

        <section id="catalog" className="store-catalog">
          <div className="store-section-head">
            <div>
              <span className="store-eyebrow">The collection</span>
              <h2>{activeCategory ? activeCategory.name : 'Cultural cloth, ready to wear'}</h2>
              <p>{pagination.total} pieces from Bahir Dar workshops.</p>
            </div>

            <form className="store-catalog-search" onSubmit={submitSearch}>
              <Search size={17} />
              <input
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Search by name or description"
                aria-label="Search the collection"
              />
              <button type="submit">Search</button>
            </form>
          </div>

          <div className="store-category-row">
            <button
              type="button"
              className={!categoryId ? 'active' : ''}
              onClick={() => updateParams({ category: '' })}
            >
              All cloth
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={String(category.id) === String(categoryId) ? 'active' : ''}
                onClick={() => updateParams({ category: category.id })}
              >
                {category.name}
              </button>
            ))}
          </div>

          {error && <div className="store-alert error">{error}</div>}

          {loading ? (
            <div className="store-loading">Loading the collection…</div>
          ) : products.length === 0 ? (
            <div className="store-empty">
              <h3>No pieces found</h3>
              <p>Try another search or browse all cloth from Bahir Dar.</p>
              <button type="button" className="store-button primary" onClick={() => setSearchParams({})}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="store-product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {pagination.last_page > 1 && (
            <div className="store-pagination">
              <button
                type="button"
                disabled={pagination.current_page <= 1}
                onClick={() => updateParams({ page: pagination.current_page - 1 })}
              >
                Previous
              </button>
              <span>Page {pagination.current_page} of {pagination.last_page}</span>
              <button
                type="button"
                disabled={pagination.current_page >= pagination.last_page}
                onClick={() => updateParams({ page: pagination.current_page + 1 })}
              >
                Next
              </button>
            </div>
          )}
        </section>

        <section id="shops" className="store-shops">
          <div className="store-section-head">
            <div>
              <span className="store-eyebrow">The weavers</span>
              <h2>Workshops around Bahir Dar</h2>
              <p>Buy straight from the people who weave, cut and finish each piece.</p>
            </div>
          </div>

          <div className="store-shop-grid">
            {shops.map((shop) => (
              <Link key={shop.id} to={`/shops/${shop.id}`} className="store-shop-card">
                <div className="store-shop-card-top">
                  <span className="store-shop-initial">
                    {shop.name ? shop.name.charAt(0) : 'W'}
                  </span>
                  <span>{shop.products_count} pieces</span>
                </div>
                <h3>{shop.name}</h3>
                <p><MapPin size={14} /> {shop.location || 'Bahir Dar'}</p>
                {shop.description && <p className="store-shop-description">{shop.description}</p>}
                <span className="store-shop-link">Visit workshop <ArrowRight size={14} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section id="story" className="store-story">
          <div className="store-story-copy">
            <span className="store-eyebrow">Our story</span>
            <h2>From a Bahir Dar loom to your door.</h2>
            <p>
              Bahir Dar sits where the Blue Nile leaves Lake Tana. Cotton has been spun and woven here
              for generations, and the tilet borders of Amhara dress are part of that inheritance.
              This marketplace keeps the money with local workshops — no middlemen, no imported imitations.
            </p>
          </div>

          <div className="store-story-points">
            {storyPoints.map(({ icon: Icon, title, text }) => (
              <div key={title} className="store-story-point">
                <Icon size={22} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
};
