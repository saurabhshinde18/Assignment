function SaveStatus({ message }) {
  if (!message) {
    return null;
  }

  return <p className="save-status">{message}</p>;
}

export default SaveStatus;
