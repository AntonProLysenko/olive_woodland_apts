import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import * as listingsAPI from "../utilities/listings-api";
import moment from "moment";


import loading from "../components/loading";
import Footer from '../components/Footer';

export default function AvailabilitiesPage() {

  const [availableListings, setAvailableListings] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  // function loaded() {

  //   const availableListings=[]//finding available listings
  //   listings.map((listing)=>{
  //   if(listing.available === true){
  //    return availableListings.push( listing)
  //   }
  //   return null
  // })

  async function getShortAvailableListings(signal){
    const listings = await listingsAPI.getShortAvailableListings(signal);
    if (signal.aborted) return;
    if (!Array.isArray(listings)) throw new Error("Invalid apartment listings response");
    setAvailableListings(listings);
  }
  
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setLoadFailed(true);
      controller.abort();
    }, 10_000);

    getShortAvailableListings(controller.signal)
      .catch(() => {
        if (!controller.signal.aborted) setLoadFailed(true);
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  },[])
  function loaded() {
    if (Array.isArray(availableListings) && availableListings.length>0){
      return (
        <>
        
        <ul className="listings-ul">
          {availableListings.map((listing, idx) => {
            
            let lastUpdate = moment(listing.updatedAt).fromNow();
            
            return (
              <li  data-aos="zoom-in"data-aos-duration="1500" key={idx}>
                <Link to={`/available/${listing._id}`}>

                  <div className="listing-ad infobox">
                    <div className="listing-ad-img">
                      <img src={listing.selectedFile1} alt = "Green Forest Apartment Interior" />
                    </div>

                    <div className="listing-title">
                      <div className="lastUpdate"> updated: {lastUpdate} </div>

                      <h3>{listing.title}</h3>

                      <h4 className="price">
                        <span className="rent">Rent:</span> ${listing.rent}/mo
                      </h4>
                    </div>

                    
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <Footer/>
          </>
      );
    }else{
      return(
        <>
      <div className="error">
      <h3 className="title">Sorry...</h3>

          <h4 className="title">
            {loadFailed ? "No apartments available" : "We don't have any apartments available right now"}
          </h4>
          {loadFailed && <p className="title" role="alert">Could not load apartment availability. Please try again later.</p>}
          <h5 className="title">
            <span> Please check out our sister property </span>{" "}
            <a className="forestLink" href="https://salemcrown.com" target="_blank" rel="noreferrer">Salem Crown Apartments</a>
          </h5>

        </div>
        <Footer/>
        </>)

    }
    
  }
  if (availableListings === null && !loadFailed) return loading();
  return loaded();
   
}
