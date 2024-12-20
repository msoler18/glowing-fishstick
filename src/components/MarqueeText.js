import React from 'react';
import '../styles/components/MarqueeText.scss';


const MarqueeText = ({texts, icon}) => {
  return (
    <div className="MarqueeText container-fluid" >
      <div className="row">
        <div className="MarqueeText__content col-12">
        {texts.map((text,index) => (
          <React.Fragment key={index}>
            <a 
            href="/categorias/confecciones">
              <h2 className="MarqueeText__content--text">
                {text}
              </h2>
              {icon && (
                <img
                  src={icon}
                  alt={text}
                  className="MarqueeText__content--icon"
                />
              )}
            </a>
          </React.Fragment>
        ))}
        </div>
      </div>
    </div>
  )
};

export default MarqueeText;