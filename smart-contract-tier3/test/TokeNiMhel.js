const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TokeNiMhel", function () {
    let TokeNiMhel;
    let token;
    let owner;
    let addr1;
    let addr2;

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        TokeNiMhel = await ethers.getContractFactory("TokeNiMhel");
        token = await TokeNiMhel.deploy(ethers.parseUnits("1000", 18));
        await token.waitForDeployment();
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await token.owner()).to.equal(owner.address);
        });

        it("Should assign the total supply of tokens to the owner", async function () {
            const ownerBalance = await token.balanceOf(owner.address);
            expect(await token.totalSupply()).to.equal(ownerBalance);
        });
    });

    describe("Transactions", function () {
        it("Should transfer tokens between accounts", async function () {
            await token.transfer(addr1.address, 50);
            const addr1Balance = await token.balanceOf(addr1.address);
            expect(addr1Balance).to.equal(50);

            await token.connect(addr1).transfer(addr2.address, 50);
            const addr2Balance = await token.balanceOf(addr2.address);
            expect(addr2Balance).to.equal(50);
        });

        it("Should fail if sender doesn't have enough tokens", async function () {
            const initialOwnerBalance = await token.balanceOf(owner.address);
            await expect(
                token.connect(addr1).transfer(owner.address, 1)
            ).to.be.reverted;
        });
    });

    describe("Minting", function () {
        it("Should allow owner to mint", async function () {
            await token.mint(addr1.address, 100);
            expect(await token.balanceOf(addr1.address)).to.equal(100);
        });

        it("Should fail if non-owner tries to mint", async function () {
            await expect(token.connect(addr1).mint(addr1.address, 100))
                .to.be.reverted;
        });
    });
});
