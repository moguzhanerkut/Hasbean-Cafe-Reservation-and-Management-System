import React from "react"
import "./Button.css"
function Button({ text, className, onClick }) {
  return (
    <button className={className} onClick={onClick}>
      <a href="">{text}</a>
    </button>
  )
}

export default Button
