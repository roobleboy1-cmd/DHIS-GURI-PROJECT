import { env } from '../config/env.js';

const errorHandler = (err, req, res, next) => {
  console.error('Cilad:', err.message);

  if (env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Qaabka JSON ee la soo diray ma saxna.' });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Aqoonsiga (ID) la soo diray ma saxna.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Xogtan hore ayay u diiwaangashan tahay.' });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && env.NODE_ENV === 'production'
      ? 'Cilad gudaha ah ayaa ka dhacday server-ka.'
      : err.message || 'Cilad gudaha ah ayaa ka dhacday server-ka.';

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
