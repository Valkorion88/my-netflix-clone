import React, { useState, useEffect, useRef } from 'react'
import './TitleCards.css';
import { Link } from 'react-router-dom';


const TitleCards = ({title, category}) => {

  const [result, setResult] = useState({ category: null, data: [], error: '' })
  const cardsRef = useRef();
  const categoryForRequest = category || 'now_playing';
  const apiData = result.category === categoryForRequest ? result.data : [];
  const errorMessage = result.category === categoryForRequest ? result.error : '';

  const handleWheel = (event) => {
    event.preventDefault();
    cardsRef.current.scrollLeft += event.deltaY;
  };

  useEffect(() => {
    const cardsElement = cardsRef.current;
    const controller = new AbortController();

    if (cardsElement) {
      cardsElement.addEventListener("wheel", handleWheel);
    }

    fetch(`/api/movies?category=${encodeURIComponent(categoryForRequest)}`, {
      signal: controller.signal,
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? `Movie API request failed with status ${response.status}`);
        }
        if (!Array.isArray(data.results)) {
          throw new Error('Movie API response did not include movie results');
        }
        return data;
      })
      .then(data => {
        setResult({ category: categoryForRequest, data: data.results, error: '' });
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          console.error('Unable to load movies:', error);
          setResult({ category: categoryForRequest, data: [], error: error.message });
        }
      });

    return () => {
      controller.abort();
      if (cardsElement) {
        cardsElement.removeEventListener("wheel", handleWheel);
      }
    };
  }, [categoryForRequest]);

  return (
    <div className="title-cards">
      <h2>{title ? title : "Popular on Netflix"}</h2>
      <div className="card-list" ref={cardsRef}>
        {errorMessage && <p className="card-list-message" role="status">{errorMessage}</p>}
        {apiData.map((card, index) => {
          const image = card.backdrop_path
            ? `https://image.tmdb.org/t/p/w500${card.backdrop_path}`
            : card.image;
          const name = card.title ?? card.original_title ?? card.name;

          return (
            <Link to={`/player/${card.id}`} className="card" key={card.id ?? name ?? index}>
              <img src={image} alt={name ?? ''} />
              <p>{name}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default TitleCards
