import { Link } from 'react-router-dom';
import useCategories from '../../hooks/useCategories';
import { displayCategoryLabel } from '../../utils/categoryLabel';

export default function CategoryTabs({ activeSlug = '' }) {
  const { categories } = useCategories();
  return (
    <nav className="s-tabs" aria-label="Gift categories">
      <Link to="/products" aria-current={activeSlug ? undefined : 'page'}>All gifts</Link>
      {categories.map((c) => (
        <Link key={c.slug} to={`/products/${c.slug}`} aria-current={activeSlug === c.slug ? 'page' : undefined}>{displayCategoryLabel(c.name)}</Link>
      ))}
    </nav>
  );
}
