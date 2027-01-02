

import { useState } from "react";
import axios from "axios";
import Carousel from '../Components/Carousel';
function Contact() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState("");

  const sendMessage = async (e) => {

    e.preventDefault();

    try {

      const api = import.meta.env.VITE_API_URL ||
        "http://localhost:5000";

      const res = await axios.post(api + "/messages", {
        name,
        email,
        message
      });

      setResult(res.data.message);

      setName("");
      setEmail("");
      setMessage("");

    } catch (err) {

      setResult(
        err.response?.data?.message ||
        "Error sending message"
      );
    }
  };
  const slides = [

    {
      image: '/jarcandle.jpg',
      alt: 'Candle',
      badge: '✦ Get in Touch - Wed Love to Hear from You- ✦',
      title: 'Contact Us',
      subtitle: 'Questions, custom orders, or just want to say hello? Drop us a message.',

    },

    {
      image: '/gypset.jpg',
      alt: 'Gypsum',
      badge: '✦ Get in Touch - Wed Love to Hear from You - ✦',
      title: 'Contact Us!',
      subtitle: 'Questions, custom orders, or just want to say hello? Drop us a message.',

    },

  ];

  return (

    <>

      <Carousel slides={slides} />
      <section className="section-pad bg-white  mt-5">


        <div className="container">



          <form onSubmit={sendMessage}>

            <input
              type="text"
              placeholder="Full Name"
              aria-label="Full Name"
              className="form-control mb-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
            />

            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              className="form-control mb-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={150}
              required
            />

            <textarea
              className="form-control mb-3"
              rows="5"
              placeholder="Message"
              aria-label="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              required
            />

            <button type="submit" className="explore-button">
              Send Message
            </button>

            {result && (
              <p className="mt-3" role="status">
                {result}
              </p>
            )}

          </form>

          <div className="col-lg-5">
            <div className="contact-info-wrapper">
              <h2 className=" mb-4">Our <em>Info</em></h2>

              <div >
                <h4>📧 Email</h4>
                <p><a href="mailto:candleandgypsumartjj@gmail.com">candleandgypsumartjj@gmail.com</a></p>
              </div>

              <div >
                <h4>📱 WhatsApp</h4>
                <p>+961 71 554 070</p>
              </div>

              <div >
                <h4>📍 Location</h4>
                <p>Aley, Mount Lebanon</p>
              </div>

              <div >
                <h4>📷 Instagram</h4>
                <p><a href="https://www.instagram.com/candlesgypsumart?igsh=MW03aGtzbZ4e-Wg0cg%3D%3D&utm_-source=qr" target="_blank">@candlesgypsumart</a></p>
              </div>

              <div >
                <h4>🕐 Studio Hours</h4>
                <p>Mon-Fri: 10am - 6pm</p>

              </div>
            </div>
          </div>
        </div>



      </section>


    </>
  );
}

export default Contact;