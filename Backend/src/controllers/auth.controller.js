const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const userModel = require("../models/user.model")
const tokenBlacklistModel = require("../models/blacklist.model")

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

async function userRegister(req, res) {
    //retrive the data from frontend
    const{username, email, password} = req.body

    if(!username || !email || !password){
        return res.status(400).json({
            message:"Please provide username, email, password"
        })
    }
    //check if username is already taken or not 
    const isUserExists = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    })
    //if username exists
    if(isUserExists){
        return res.status(400).json({
            message: "Username is already taken"
        })
    }
    //hashed the password than create the user 
    const hash = await bcrypt.hash(password, 10)

    //if user is not exists
    const user = await userModel.create({
        username,
        email,
        password: hash

    })

     //create the token for the user 
    const token = jwt.sign({
        //putting user information inside the token so the backend can identify the user later.
        id: user._id,
        username: user.username
    }, process.env.JWT_SECRET, {expiresIn: "1d"})

    //browser save the token in cookies 
    res.cookie("token", token, cookieOptions)
    res.status(201).json({
        message:"User register successfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

async function userLogin(req, res){
    const{email, password} = req.body

    if(!email || !password){
        return res.status(401).json({
            message: "Unauthorized, email or password is required"
        })
    }
    const user = await userModel.findOne({
        $or:[
            {email}
        ]
    })

    if(!user){
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    //if email is correct check password
    const isPassswordValid = await bcrypt.compare(password, user.password)
    if(!isPassswordValid){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }
    //create new user
    const token = await jwt.sign({
        id: user._id,
        username: user.username
    }, process.env.JWT_SECRET, {expiresIn:"1d"})
    
    //browser save the token in cookies 
    res.cookie("token", token, cookieOptions)
    res.status(200).json({
        message:"User login successfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}
async function userLogout(req, res){
    const token = req.cookies.token

    if(token){
        //blacklist the token 
        await tokenBlacklistModel.create({token})
    }
    
    //clear the cookies
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    })

    res.status(200).json({
        message:"user Logout Successfully"
    })
}
async function userGetme(req, res){
    const user = await userModel.findById(req.user.id)//id cz we pass the id in the token while creating it

    if(!user){
        return res.status(404).json({
            message: "User not found"
        })
    }
    return res.status(200).json({
        message:"User details fetched successfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

module.exports ={
    userRegister,
    userLogin,
    userLogout,
    userGetme
}