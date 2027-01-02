
import { useState, useEffect } from "react";
import axios from "axios";
import Carousel from '../Components/Carousel';
import ProductCard from '../Components/ProductCard';
function Products({ cart, addProduct }) {
  const slides = [

    {
      image: '/jarcandle.jpg',
      alt: 'Candle',
      badge: '✦ Handcrafted in Lebanon ✦',
      title: 'Candle <em>&amp;</em> Gypsum <br /> Products!',
      subtitle:
        'Explore our collection of hand-poured candles and bespoke gypsum creations, crafted to make every space feel special.',

    },

    {
      image: '/gypset.jpg',
      alt: 'Gypsum',
      badge: '✦ Luxury Handmade Pieces ✦',
      title: 'Elegant <em>Gypsum</em> Collection',
      subtitle:
        'Discover our exquisite range of handmade gypsum pieces, each one a testament to artisanal excellence.',
    },

  ];

  const [products, setProducts] = useState([]);//we Created an initially empty products array. Stores the products retrieved from the database.

  useEffect(() => {
    //use effect Runs the fetching code when the component loads.
    const fetchProducts = async () => { // asyn Allows us to use await.
      try {
const api = import.meta.env.VITE_API_URL ||
            "http://localhost:5000";

const res = await axios.get(api + "/products");// await Waits for the backend response.
        //axios.get()	Sends a GET request to the backend.

        setProducts(res.data);//res.data	Contains the four products .

      } catch (err) {
        console.log(err);//catch	Handles request errors.
      }
    };

    fetchProducts();

  }, []);//The empty array ensures the effect runs only once when the component mounts.

  return (



    <>
      <Carousel slides={slides} />

      <section className="section-pad bg-cream gap-5">
        <div className="container">

          <div className="text-center mb-5">
            <span className="section-label">
              Our Products
            </span>

            <h2 className="section-title">
              Crafted with <i>intention</i>
            </h2>

            <p
              style={{
                color: 'var(--text-muted)',
                maxWidth: '480px',
                margin: '12px auto 0',
                fontSize: '15px',
                lineHeight: '1.8'
              }}
            >
              Each piece is made to order — unique,
              personal, and lasting.
            </p>
          </div>

          <div className="row g-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                addProduct={addProduct}
                quantity={
                  cart.find(item => item.id === product.id)?.quantity || 0
                }
              />
            ))}
          </div>

        </div>
      </section>
    </>


  );
}

export default Products;