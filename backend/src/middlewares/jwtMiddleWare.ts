import jwt from "jsonwebtoken";
import {type JwtPayload }from "jsonwebtoken";



const verifyToken = (req: any, res: any, next: any) => {
    const token =req.headers.authorization?.split(' ')[1];

    const secretKey = String(process.env.JWT_SECRET);

    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const decoded = jwt.verify(token, secretKey) as JwtPayload;
        req.userInfo = {username: decoded.username};
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Forbidden' });
    }
}
export default verifyToken;