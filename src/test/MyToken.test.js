const { expect } = require("chai");
const hre = require("hardhat");

describe("MyToken", function () {
  const initialSupply = hre.ethers.parseEther("1000000");

  it("Should deploy with correct initial supply", async function () {
    const [deployer] = await hre.ethers.getSigners();
    const MyToken = await hre.ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();

    expect(await myToken.balanceOf(deployer.address)).to.equal(initialSupply);
    expect(await myToken.totalSupply()).to.equal(initialSupply);
  });

  it("Should mint new tokens when called by owner", async function () {
    const [, alice] = await hre.ethers.getSigners();
    const MyToken = await hre.ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();

    const mintAmount = hre.ethers.parseEther("100");
    await expect(myToken.mint(alice.address, mintAmount))
      .to.emit(myToken, "Transfer")
      .withArgs(hre.ethers.ZeroAddress, alice.address, mintAmount);

    expect(await myToken.balanceOf(alice.address)).to.equal(mintAmount);
  });

  it("Should revert mint when caller is not the owner", async function () {
    const [, attacker, alice] = await hre.ethers.getSigners();
    const MyToken = await hre.ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();

    await expect(
      myToken.connect(attacker).mint(alice.address, hre.ethers.parseEther("1")),
    ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
  });

  it("Should transfer tokens between accounts", async function () {
    const [deployer, bob] = await hre.ethers.getSigners();
    const MyToken = await hre.ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();

    const amount = hre.ethers.parseEther("50");
    await expect(myToken.transfer(bob.address, amount))
      .to.emit(myToken, "Transfer")
      .withArgs(deployer.address, bob.address, amount);

    expect(await myToken.balanceOf(bob.address)).to.equal(amount);
  });

  it("Should revert when transferring more than balance", async function () {
    const [, bob] = await hre.ethers.getSigners();
    const MyToken = await hre.ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(initialSupply);
    await myToken.waitForDeployment();

    await expect(
      myToken.connect(bob).transfer(bob.address, hre.ethers.parseEther("1")),
    ).to.be.revertedWithCustomError(myToken, "ERC20InsufficientBalance");
  });
});
