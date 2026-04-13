import PropTypes from 'prop-types';

const VehicleCard = ({ title, image, price, category, description }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col">
      <div className="w-full h-48 bg-gray-200 flex items-center justify-center p-4">
        <img
          src={image}
          alt={title}
          className="max-h-full max-w-full object-contain"
        />
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {title}
        </h3>
        <p className="text-sm text-gray-500 mb-2 capitalize">{category}</p>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-grow">
          {description}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-bold text-green-600">
            ${price?.toFixed(2)}
          </span>
          <button
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
            aria-label={`View details for ${title}`}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

VehicleCard.propTypes = {
  title: PropTypes.string.isRequired,
  image: PropTypes.string.isRequired,
  price: PropTypes.number.isRequired,
  category: PropTypes.string,
  description: PropTypes.string,
};

export default VehicleCard;
