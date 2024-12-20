import React from 'react';
import '../styles/components/MultiRowIcon.scss';


const MultiRowIcon = ({ sectionTitle, sectionSubtitle, content }) => {
  return (
    <div className="RowIcon container General__container">
      <h2 className="RowIcon__title">
        {sectionTitle}
      </h2>
      <p className="RowIcon__subtitle">
        {sectionSubtitle}
      </p>
      <div className="RowIcon__content row">
        {content.map((card, index) => (
          <div key={index} className="col-12 col-sm-3 RowIcon__card">
            <img
              src={card.icon}
              alt={card.title}
              className="RowIcon__card--img"
              loading="lazy"
            />
            <h3 className="RowIcon__card--title">
              {card.title}
            </h3>
            <p className="RowIcon__card--description">
              {card.subtitle}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MultiRowIcon;