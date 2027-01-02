function ProductCard({ product, addProduct, quantity = 0 }) {
  return (
    <div className="col-md-6 col-lg-4">
      <div className="product-card">
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <div className="imgpr">
          <img
            src={import.meta.env.BASE_URL + product.image.replace(/^\//, '')}
            alt={product.name}
            className="img-fluid"
          />
        </div>
        <p className="product-type">{product.type}</p>
        <h3 className="prod-name">{product.name}</h3>
        <p className="about-product">{product.description}</p>
        <p className="product-price">${product.price} <sub>USD</sub></p>
        {addProduct && (
          <button className="jj-buy" onClick={() => addProduct(product)}
            disabled={quantity >= product.stock}>
            {product.stock === 0 ? 'Out of stock' :
              quantity >= product.stock ? 'All available units in cart' :
                quantity ? 'Add another (' + quantity + ' in cart)' : 'Add to cart'}
          </button>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
